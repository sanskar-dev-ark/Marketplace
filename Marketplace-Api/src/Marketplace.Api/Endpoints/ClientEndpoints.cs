using System.Text.Json;
using System.Text.Json.Nodes;
using System.Text.RegularExpressions;
using Marketplace.Api.Data;
using Marketplace.Api.Designs;
using Marketplace.Api.Security;
using Marketplace.Api.Social;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace Marketplace.Api.Endpoints;

public sealed record ClientInput(string? Name, bool? Active, string[]? AllowedOrigins, string? ProfileUrl, string? ProfileKeyHeader, string? ProfileKey, Dictionary<string, string>? ProfileFields,
    int? DailyTextPerUser, int? DailyPicturesPerUser, int? DailyText, int? DailyPictures, int? MonthlyText, int? MonthlyPictures, string? TextModel, string? ImageModel);
public sealed record ModelInput(string? TextModel, string? ImageModel);
public sealed record KeyInput(string? Name, bool CanAdmin, string[]? AllowedIps, DateTimeOffset? ExpiresAt);
public sealed record KeyChange(string[]? AllowedIps);
public sealed record TokenInput(string? UserId, string? Role);
public sealed record ProfileInput(string? Name, string? Tagline, string? Description, string? Website, string? PrimaryColor, string? SecondaryColor, string? LogoUrl, string? LogoBase64);

/// <summary>For us (owner key) and for client apps' servers (API key). Nothing here can be used from a browser.</summary>
public static partial class ClientEndpoints
{
    static readonly string[] ProfileFieldNames = ["name", "tagline", "description", "website", "primaryColor", "secondaryColor", "logoUrl"];

    public static void Map(IEndpointRouteBuilder app)
    {
        var owner = app.MapGroup("/v1/owner").RequireRateLimiting("server").ExcludeFromDescription();
        owner.AddEndpointFilter(async (context, next) =>
        {
            Access.RequireOwner(context.HttpContext, context.HttpContext.RequestServices.GetRequiredService<Settings>());
            return await next(context);
        });

        owner.MapGet("/clients", async (MarketplaceDb db) => (await db.Clients.AsNoTracking().OrderBy(c => c.Name).ToListAsync()).Select(View));
        owner.MapPost("/clients", async (ClientInput input, MarketplaceDb db, Vault vault, SafeHttp http, Settings settings) =>
        {
            ClientApp client = null!;
            await db.InTransaction(async () =>
            {
                db.ChangeTracker.Clear();
                db.Add(client = new ClientApp { Name = Text.Line(input.Name, 100, "name", true) });
                await db.SaveChangesAsync(); // its id is needed to encrypt the profile key
                Apply(client, input, vault, http, settings.OpenAi);
                db.Log("client.created", $"{client.Id} {client.Name}");
                await db.SaveChangesAsync();
            });
            return Results.Created($"/v1/owner/clients/{client.Id}", View(client));
        });
        owner.MapPatch("/clients/{id:int}", async (int id, ClientInput input, MarketplaceDb db, Vault vault, SafeHttp http, Settings settings) =>
        {
            var client = await db.Clients.FindAsync(id) ?? throw ApiException.NotFound("That client app");
            Apply(client, input, vault, http, settings.OpenAi);
            db.Log("client.changed", $"{client.Id} active={client.Active}");
            await db.SaveChangesAsync();
            return View(client);
        });
        owner.MapGet("/models", (Settings settings) => new { text = settings.OpenAi.TextChoices, image = settings.OpenAi.ImageChoices, usualText = settings.OpenAi.TextModel, usualImage = settings.OpenAi.ImageModel });
        owner.MapGet("/clients/{id:int}/models", async (int id, MarketplaceDb db, Caller caller) =>
        {
            var client = await db.Clients.AsNoTracking().SingleOrDefaultAsync(c => c.Id == id) ?? throw ApiException.NotFound("That client app");
            caller.Become(id);
            return new { client.TextModel, client.ImageModel, people = await db.Users.Where(u => u.TextModel != "" || u.ImageModel != "").OrderBy(u => u.Id).Select(u => new { userId = u.ExternalId, u.TextModel, u.ImageModel }).ToListAsync() };
        });
        owner.MapPut("/clients/{id:int}/users/{userId}/models", async (int id, string userId, ModelInput input, MarketplaceDb db, Caller caller, Settings settings) =>
        {
            if (!await db.Clients.AnyAsync(c => c.Id == id)) throw ApiException.NotFound("That client app");
            caller.Become(id);
            var (text, image) = (Model(input.TextModel, "", settings.OpenAi.TextChoices, "textModel"), Model(input.ImageModel, "", settings.OpenAi.ImageChoices, "imageModel"));
            var user = await FindOrAdd(db, userId); // they may not have signed in yet
            (user.TextModel, user.ImageModel) = (text, image);
            db.Log("user.models", $"{user.Id}: {(text == "" ? "-" : text)} {(image == "" ? "-" : image)}");
            await db.SaveChangesAsync();
            return new { userId = user.ExternalId, user.TextModel, user.ImageModel };
        });
        owner.MapGet("/clients/{id:int}/keys", async (int id, MarketplaceDb db) => (await db.ApiKeys.AsNoTracking().Where(k => k.ClientId == id).ToListAsync())
            .Select(k => new { k.Id, k.Name, k.CanAdmin, allowedIps = k.AllowedIps.Split(' ', StringSplitOptions.RemoveEmptyEntries), k.CreatedAt, k.ExpiresAt, k.RevokedAt, k.LastUsedAt }));
        owner.MapPost("/clients/{id:int}/keys", async (int id, KeyInput input, MarketplaceDb db) =>
        {
            if (!await db.Clients.AnyAsync(c => c.Id == id)) throw ApiException.NotFound("That client app");
            if (input.ExpiresAt < DateTimeOffset.UtcNow) throw ApiException.Bad("\"expiresAt\" is in the past.");
            var (row, secret) = Access.NewKey(id, Text.Line(input.Name, 100, "name", true), input.CanAdmin, Access.Addresses(input.AllowedIps), input.ExpiresAt?.UtcDateTime);
            db.Add(row);
            await db.SaveChangesAsync();
            db.Log("key.created", $"{row.Id} for {id}, admin={row.CanAdmin}");
            await db.SaveChangesAsync();
            return Results.Ok(new { row.Id, key = $"mk_{row.Id}_{secret}", note = "Store this key now. It cannot be shown again." });
        });
        owner.MapPatch("/keys/{keyId:int}", async (int keyId, KeyChange input, MarketplaceDb db) =>
        {
            var key = await db.ApiKeys.FindAsync(keyId) ?? throw ApiException.NotFound("That key");
            key.AllowedIps = Access.Addresses(input.AllowedIps);
            db.Log("key.addresses", $"{key.Id} of {key.ClientId}: {key.AllowedIps}");
            await db.SaveChangesAsync();
            return Results.NoContent();
        });
        owner.MapDelete("/keys/{keyId:int}", async (int keyId, MarketplaceDb db) =>
        {
            var key = await db.ApiKeys.FindAsync(keyId) ?? throw ApiException.NotFound("That key");
            key.RevokedAt ??= DateTime.UtcNow;
            db.Log("key.revoked", $"{key.Id} of {key.ClientId}");
            await db.SaveChangesAsync();
            return Results.NoContent();
        });
        owner.MapGet("/clients/{id:int}/usage", async (int id, MarketplaceDb db) =>
        {
            var from = DateOnly.FromDateTime(DateTime.UtcNow).AddDays(-62);
            return await db.AiUsage.Where(u => u.ClientId == id && u.Day >= from).GroupBy(u => new { u.Day, u.Kind }).Select(g => new { g.Key.Day, g.Key.Kind, count = g.Sum(u => u.Count), users = g.Count() }).OrderBy(g => g.Day).ToListAsync();
        });
        owner.MapGet("/audit", async (int? clientId, int? page, MarketplaceDb db) =>
        {
            var (skip, take) = Workspace.Page(page, 100);
            return await db.Audit.AsNoTracking().Where(a => clientId == null || a.ClientId == clientId).OrderByDescending(a => a.Id).Skip(skip).Take(take).ToListAsync();
        });

        var server = app.MapGroup("/v1").RequireRateLimiting("server").WithTags("Your server (API key)");

        server.MapPost("/tokens", async (TokenInput input, HttpContext http, Access access, MarketplaceDb db) =>
        {
            var key = await access.RequireKey(http);
            var role = input.Role ?? Access.User;
            if (role is not (Access.User or Access.Admin)) throw ApiException.Bad("\"role\" must be \"user\" or \"admin\".");
            if (role == Access.Admin && !key.CanAdmin) throw new ApiException(403, "not_allowed", "This API key cannot create admin tokens.");
            var user = await FindOrAdd(db, input.UserId);
            if (role == Access.Admin) db.Log("token.admin", user.ExternalId);
            await db.SaveChangesAsync();
            var (token, expiresAt) = access.Issue(key, user, role);
            return Results.Ok(new { token, expiresAt, role });
        }).WithSummary("Swap your API key for a short-lived token for one person. role: \"user\" (default) or \"admin\".");

        server.MapPut("/users/{userId}", async (string userId, ProfileInput input, HttpContext http, Access access, MarketplaceDb db, Workspace work, SafeHttp safe) =>
        {
            await access.RequireKey(http);
            var user = await FindOrAdd(db, userId);
            await SetProfile(user, input, db, work, safe);
            await db.SaveChangesAsync();
            return ProfileView(user, work);
        }).WithMetadata(new RequestSizeLimitAttribute(12 * 1024 * 1024)).WithSummary("Send us a user's business details, to make brand kits from. Fields you leave out stay as they are.");

        server.MapDelete("/users/{userId}", async (string userId, HttpContext http, Access access, MarketplaceDb db, Caller caller, Connector connector) =>
        {
            await access.RequireKey(http);
            userId = SameId(userId);
            var user = await db.Users.SingleOrDefaultAsync(u => u.ExternalId == userId) ?? throw ApiException.NotFound("That user");
            caller.Become(user.ClientId, user.Id);
            foreach (var network in await db.Connections.Where(c => c.UserId == user.Id).Select(c => c.Network).ToListAsync()) await connector.Disconnect(network);
            await db.InTransaction(async () =>
            {
                await db.TakeTurns();
                await db.Posts.Where(p => p.UserId == user.Id).ExecuteDeleteAsync();
                await db.BrandKits.Where(b => b.UserId == user.Id).ExecuteDeleteAsync();
                await db.ConnectAttempts.Where(a => a.UserId == user.Id).ExecuteDeleteAsync();
                await db.Users.Where(u => u.Id == user.Id).ExecuteUpdateAsync(s => s.SetProperty(u => u.LogoMediaId, (int?)null));
                await db.Media.Where(m => m.UserId == user.Id).ExecuteDeleteAsync();
                await db.Users.Where(u => u.Id == user.Id).ExecuteDeleteAsync();
                db.ChangeTracker.Clear();
                db.Log("user.deleted");
                await db.SaveChangesAsync();
            });
            return Results.NoContent();
        }).WithSummary("Delete a user and everything they made: brand kits, posts, pictures and social logins.");
    }

    static object View(ClientApp c) => new
    {
        c.Id, c.Name, c.Active, allowedOrigins = c.AllowedOrigins.Split(' ', StringSplitOptions.RemoveEmptyEntries), c.ProfileUrl, c.ProfileKeyHeader, hasProfileKey = c.ProfileKeyEncrypted != "",
        profileFields = c.ProfileFields == "" ? null : JsonNode.Parse(c.ProfileFields), c.DailyTextPerUser, c.DailyPicturesPerUser, c.DailyText, c.DailyPictures, c.MonthlyText, c.MonthlyPictures, c.TextModel, c.ImageModel, c.CreatedAt
    };

    [GeneratedRegex("^[A-Za-z0-9-]{1,60}\\z")] private static partial Regex HeaderName();

    static void Apply(ClientApp c, ClientInput i, Vault vault, SafeHttp http, OpenAiSettings ai)
    {
        if (i.Name is not null) c.Name = Text.Line(i.Name, 100, "name", true);
        c.Active = i.Active ?? c.Active;
        if (i.AllowedOrigins is not null)
        {
            foreach (var origin in i.AllowedOrigins)
                if (!Uri.TryCreate(origin, UriKind.Absolute, out var uri) || origin.Contains(' ') || !Text.IsPlain(origin) || uri.GetLeftPart(UriPartial.Authority) != origin || (uri.Scheme == "http" && !uri.IsLoopback) || uri.Scheme is "javascript" or "data" or "file")
                    throw ApiException.Bad($"\"{Text.Cut(origin, 100)}\" is not an origin. Use the form https://app.example.com, without a path.");
            c.AllowedOrigins = Text.Line(string.Join(' ', i.AllowedOrigins), 2000, "allowedOrigins");
        }
        if (i.ProfileUrl is not null)
        {
            c.ProfileUrl = Text.Line(i.ProfileUrl, 500, "profileUrl");
            if (c.ProfileUrl != "")
            {
                http.CheckAddress(c.ProfileUrl.Replace("{userId}", "1"), "profileUrl");
                // The id may not decide which server we call.
                if (!c.ProfileUrl.Contains("{userId}") || c.ProfileUrl.IndexOf("{userId}", StringComparison.Ordinal) < c.ProfileUrl.IndexOf('/', 8)) throw ApiException.Bad("\"profileUrl\" must contain {userId} in its path or query.");
            }
        }
        if (i.ProfileKeyHeader is not null) c.ProfileKeyHeader = i.ProfileKeyHeader == "" || HeaderName().IsMatch(i.ProfileKeyHeader) ? i.ProfileKeyHeader : throw ApiException.Bad("\"profileKeyHeader\" is not a header name.");
        if (i.ProfileKey is not null) c.ProfileKeyEncrypted = i.ProfileKey == "" ? "" : vault.Seal(!Text.IsPlain(i.ProfileKey) || i.ProfileKey.Length > 500 ? throw ApiException.Bad("\"profileKey\" can be at most 500 plain characters.") : i.ProfileKey, $"client:{c.Id}");
        if (i.ProfileFields is not null)
        {
            if (i.ProfileFields.Keys.Except(ProfileFieldNames).FirstOrDefault() is { } unknown) throw ApiException.Bad($"\"profileFields\" does not know \"{Text.Cut(unknown, 50)}\". Use: {string.Join(", ", ProfileFieldNames)}.");
            c.ProfileFields = Text.Line(JsonSerializer.Serialize(i.ProfileFields), 2000, "profileFields");
        }
        static int Limit(int? value, int current, string field) => value is null ? current : value is >= 0 and <= 10_000_000 ? value.Value : throw ApiException.Bad($"\"{field}\" is out of range.");
        c.DailyTextPerUser = Limit(i.DailyTextPerUser, c.DailyTextPerUser, "dailyTextPerUser");
        c.DailyPicturesPerUser = Limit(i.DailyPicturesPerUser, c.DailyPicturesPerUser, "dailyPicturesPerUser");
        c.DailyText = Limit(i.DailyText, c.DailyText, "dailyText");
        c.DailyPictures = Limit(i.DailyPictures, c.DailyPictures, "dailyPictures");
        c.MonthlyText = Limit(i.MonthlyText, c.MonthlyText, "monthlyText");
        c.MonthlyPictures = Limit(i.MonthlyPictures, c.MonthlyPictures, "monthlyPictures");
        c.TextModel = Model(i.TextModel, c.TextModel, ai.TextChoices, "textModel");
        c.ImageModel = Model(i.ImageModel, c.ImageModel, ai.ImageChoices, "imageModel");
    }

    /// <summary>One of the offered models, or "" to go back to the usual one.</summary>
    static string Model(string? value, string current, string[] offered, string field) => value is null ? current : value == "" || offered.Contains(value) ? value
        : throw ApiException.Bad($"\"{field}\" must be one of: {string.Join(", ", offered)}; or empty for the usual one.");

    /// <summary>A UUID means the same in capitals and small letters, and systems differ in which they send. Other ids are kept as they are.</summary>
    static string SameId(string id) => Guid.TryParseExact(id, "D", out var uuid) ? uuid.ToString() : id;

    static async Task<EndUser> FindOrAdd(MarketplaceDb db, string? externalId)
    {
        if (string.IsNullOrWhiteSpace(externalId) || externalId.Length > 200 || externalId is "." or ".." || !Text.IsPlain(externalId) || externalId != externalId.Trim())
            throw ApiException.Bad("\"userId\" must be your own id for this person: 1 to 200 plain letters, digits and signs.");
        externalId = SameId(externalId);
        if (await db.Users.SingleOrDefaultAsync(u => u.ExternalId == externalId) is { } known) return known;
        var user = new EndUser { ExternalId = externalId };
        db.Add(user);
        try { await db.SaveChangesAsync(); return user; }
        catch (DbUpdateException) // two first requests at the same moment
        {
            db.Entry(user).State = EntityState.Detached;
            return await db.Users.SingleAsync(u => u.ExternalId == externalId);
        }
    }

    /* ---------- profile ---------- */

    public static object ProfileView(EndUser u, Workspace work) => new { u.Name, u.Tagline, u.Description, u.Website, u.PrimaryColor, u.SecondaryColor, logoUrl = work.Link(u.LogoMediaId), u.ProfileUpdatedAt };

    static async Task SetProfile(EndUser user, ProfileInput i, MarketplaceDb db, Workspace work, SafeHttp safe)
    {
        if (i.Name is not null) user.Name = Text.Line(i.Name, 100, "name");
        if (i.Tagline is not null) user.Tagline = Text.Line(i.Tagline, 120, "tagline");
        if (i.Description is not null) user.Description = Text.Block(i.Description, 2000, "description");
        if (i.Website is not null) user.Website = Text.Url(i.Website, "website");
        if (i.PrimaryColor is not null) user.PrimaryColor = Text.Color(i.PrimaryColor, "", "primaryColor");
        if (i.SecondaryColor is not null) user.SecondaryColor = Text.Color(i.SecondaryColor, "", "secondaryColor");
        if (i.LogoUrl == "" || i.LogoBase64 == "") (user.Logo, user.LogoMediaId) = (null, null);
        else if (i.LogoUrl is not null || i.LogoBase64 is not null)
        {
            byte[] bytes;
            if (i.LogoUrl is not null) bytes = await safe.Get(i.LogoUrl, "logoUrl", PictureCheck.MaxUpload);
            else try { bytes = Convert.FromBase64String(i.LogoBase64!); } catch (FormatException) { throw ApiException.Bad("\"logoBase64\" is not base64."); }
            var clean = await PictureCheck.CleanInTurn(bytes, true);
            // The same logo is often sent at every sign-in; keep one copy.
            var current = await db.Media.AsNoTracking().Where(m => m.Id == user.LogoMediaId).Select(m => m.Content.Bytes).SingleOrDefaultAsync();
            if (current is null || !current.AsSpan().SequenceEqual(clean.Bytes)) user.Logo = work.Store(clean, user.Id);
        }
        user.ProfileUpdatedAt = DateTime.UtcNow;
    }

    /// <summary>Asks the client app's own API for the person's details.</summary>
    public static async Task Fetch(EndUser user, MarketplaceDb db, Workspace work, SafeHttp safe, Vault vault)
    {
        var client = await db.Clients.AsNoTracking().SingleAsync(c => c.Id == user.ClientId);
        if (client.ProfileUrl == "") throw new ApiException(409, "no_profile_url", "This app sends the details itself; there is no address to fetch them from.");
        var key = client.ProfileKeyEncrypted == "" ? "" : vault.Open(client.ProfileKeyEncrypted, $"client:{client.Id}");
        var bytes = await safe.Get(client.ProfileUrl.Replace("{userId}", Uri.EscapeDataString(user.ExternalId)), "profile", 1024 * 1024, key == "" ? null : (client.ProfileKeyHeader == "" ? "Authorization" : client.ProfileKeyHeader, key));
        JsonNode? answer;
        try { answer = JsonNode.Parse(bytes); } catch (JsonException) { throw new ApiException(502, "fetch_failed", "The app's profile address did not answer with JSON."); }
        var fields = client.ProfileFields == "" ? ProfileFieldNames.ToDictionary(f => f, f => f) : JsonSerializer.Deserialize<Dictionary<string, string>>(client.ProfileFields)!;
        string? Read(string name, int max)
        {
            if (!fields.TryGetValue(name, out var path)) return null;
            var node = answer;
            foreach (var step in path.Split('.')) node = (node as JsonObject)?[step];
            return node is JsonValue ? Text.Cut(node.ToString(), max) : null;
        }
        // Their data may not fit our rules exactly. A bad colour or logo should not stop the rest.
        static string? Colour(string? c) => c is not null && Regex.IsMatch(c, "^#[0-9A-Fa-f]{6}\\z") ? c : null;
        var website = Read("website", 500);
        await SetProfile(user, new(Read("name", 100), Read("tagline", 120), Read("description", 2000), Uri.TryCreate(website, UriKind.Absolute, out var w) && w.Scheme is "http" or "https" && Text.IsPlain(w.AbsoluteUri) ? w.AbsoluteUri : null,
            Colour(Read("primaryColor", 20)), Colour(Read("secondaryColor", 20)), null, null), db, work, safe);
        if (Read("logoUrl", 2000) is { Length: > 0 } logo)
            try { await SetProfile(user, new(null, null, null, null, null, null, logo, null), db, work, safe); } catch (ApiException) { }
    }
}
