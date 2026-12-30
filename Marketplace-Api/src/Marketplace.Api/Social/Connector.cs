using System.Security.Cryptography;
using System.Text.Json;
using Marketplace.Api.Data;
using Marketplace.Api.Security;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Caching.Memory;

namespace Marketplace.Api.Social;

/// <summary>Connecting a person's social accounts and using the logins. Everything is limited to the caller's own.</summary>
public sealed class Connector(MarketplaceDb db, Caller caller, Vault vault, Networks networks, IMemoryCache cache)
{
    static readonly TimeSpan AttemptLife = TimeSpan.FromMinutes(15);

    IQueryable<Connection> Mine => db.Connections.Where(c => c.UserId == caller.UserId);
    List<Place> Places(Connection c) => JsonSerializer.Deserialize<List<Place>>(vault.Open(c.PlacesEncrypted, Owner(c)))!;
    void Keep(Connection c, List<Place> places)
    {
        c.PlacesEncrypted = vault.Seal(JsonSerializer.Serialize(places), Owner(c));
        if (c.PlacesEncrypted.Length > Limits.Places) throw new NetworkException("This login manages too many Pages. Sign in with one that manages fewer.");
    }
    static string Owner(Connection c) => $"connection:{c.UserId}:{c.Network}";
    static bool Lapsed(Connection c, DateTime? at = null) => c.Expired || c.EndsAt < (at ?? DateTime.UtcNow);
    static void Check(string network) { if (!Networks.All.Contains(network)) throw ApiException.NotFound("That network"); }

    public async Task<object> List()
    {
        var mine = await Mine.AsNoTracking().ToDictionaryAsync(c => c.Network);
        return Networks.All.Select(n =>
        {
            var c = mine.GetValueOrDefault(n);
            var places = c is null ? [] : Places(c);
            var place = places.Find(p => p.Id == c!.SelectedId);
            return new
            {
                network = n, label = Networks.Label(n), available = networks.Ready(n), byHand = Networks.ByHand(n), connected = place is not null, needsReconnect = c is not null && Lapsed(c), needsChoice = c is not null && place is null,
                accountName = place?.Name, avatarUrl = place?.AvatarUrl, connectedAt = c?.ConnectedAt, canSwitch = places.Count > 1, canRead = place is not null && networks.CanRead(n, place), captionLimit = Networks.CaptionLimit(n)
            };
        }).ToList();
    }

    /// <summary>The networks a post can go to at that moment.</summary>
    public async Task<HashSet<string>> Usable(DateTime at) => [.. (await Mine.AsNoTracking().Where(c => c.SelectedId != "").ToListAsync()).Where(c => !Lapsed(c, at)).Select(c => c.Network), .. Networks.All.Where(Networks.ByHand)];

    /* ---------- connecting ---------- */

    /// <summary>Step 1: where to send the person to sign in.</summary>
    public async Task<string> Start(string network, string returnUrl)
    {
        Check(network);
        if (Networks.ByHand(network)) throw ApiException.Bad($"{Networks.Label(network)} does not need to be connected.");
        if (!networks.Ready(network)) throw new ApiException(503, "network_off", $"{Networks.Label(network)} is not switched on yet.");
        var allowed = (await db.Clients.AsNoTracking().SingleAsync(c => c.Id == caller.ClientId)).AllowedOrigins.Split(' ', StringSplitOptions.RemoveEmptyEntries);
        if (returnUrl.Length > 500 || !Text.IsPlain(returnUrl) || !Uri.TryCreate(returnUrl, UriKind.Absolute, out var uri) || uri.UserInfo != "" || !allowed.Contains(uri.GetLeftPart(UriPartial.Authority)))
            throw ApiException.Bad("\"returnUrl\" must be a page on one of this app's allowed origins.");
        var limit = DateTime.UtcNow - AttemptLife;
        await db.ConnectAttempts.Where(a => a.UserId == caller.UserId && a.CreatedAt < limit).ExecuteDeleteAsync();
        var secret = Text.RandomUrlSafe(32);
        var attempt = new ConnectAttempt { UserId = caller.UserId, Network = network, StateHash = Access.Hash(secret), ReturnUrl = returnUrl };
        db.Add(attempt);
        await db.SaveChangesAsync();
        return networks.LoginUrl(network, $"{attempt.Id}.{secret}");
    }

    async Task<ConnectAttempt?> Find(string network, string? state)
    {
        var parts = (state ?? "").Split('.', 2);
        if (parts.Length != 2 || !int.TryParse(parts[0], System.Globalization.NumberStyles.None, null, out var id)) return null;
        var limit = DateTime.UtcNow - AttemptLife;
        var attempt = await db.ConnectAttempts.IgnoreQueryFilters().AsNoTracking().SingleOrDefaultAsync(a => a.Id == id && a.Network == network && a.CreatedAt > limit);
        return attempt is not null && CryptographicOperations.FixedTimeEquals(attempt.StateHash, Access.Hash(parts[1])) ? attempt : null;
    }

    /// <summary>Step 2: the network sends the browser back to us, and we pass it on to the client app's page. Nothing is
    /// connected here, because we cannot tell who is holding this browser. If someone tricks another person into opening their
    /// sign-in link, that person lands here, and step 3 fails because they are not the one who started it.</summary>
    public async Task<string?> PassOn(string network, string? state, string? code, string? error)
    {
        if (await Find(network, state) is not { } attempt) return null;
        var result = !string.IsNullOrEmpty(code) && string.IsNullOrEmpty(error) ? $"code={Uri.EscapeDataString(code)}"
            : $"error={(error is not null && (error.Contains("denied") || error.Contains("cancel")) ? "cancelled" : "failed")}";
        var url = new UriBuilder(attempt.ReturnUrl) { Fragment = "" };
        url.Query = $"{url.Query.TrimStart('?')}{(url.Query.Length > 1 ? "&" : "")}network={network}&state={Uri.EscapeDataString(state!)}&{result}";
        return url.Uri.AbsoluteUri;
    }

    /// <summary>Step 3: the client app's page, with the token of the person who started it, hands over what it received.
    /// An existing connection is only replaced once the new one works.</summary>
    public async Task<object> Finish(string network, string? state, string? code)
    {
        Check(network);
        var attempt = await Find(network, state);
        // Deleting it is what makes the link work only once, even if two copies arrive together.
        if (attempt is null || attempt.ClientId != caller.ClientId || attempt.UserId != caller.UserId || string.IsNullOrEmpty(code)
            || await db.ConnectAttempts.Where(a => a.Id == attempt.Id).ExecuteDeleteAsync() == 0) throw ApiException.Bad("This sign-in is not valid any more. Please start again.", "sign_in_expired");
        try
        {
            var places = await networks.SignIn(network, code);
            if (places.Count == 0) throw new NetworkException(Networks.NothingFound(network));
            var row = await Mine.SingleOrDefaultAsync(c => c.Network == network);
            if (row is null) db.Add(row = new Connection { UserId = caller.UserId, Network = network });
            var usable = places.Where(p => p.CanPost).ToList();
            row.SelectedId = usable.Find(p => p.Id == row.SelectedId)?.Id ?? (places.Count == 1 && usable.Count == 1 ? usable[0].Id : "");
            // LinkedIn logins cannot be renewed in the background: they end after about 60 days.
            (row.ConnectedAt, row.Expired, row.EndsAt) = (DateTime.UtcNow, false, network == "linkedin" ? places[0].Secret.ExpiresAt : null);
            Keep(row, places);
            db.Log("connection.made", network);
            await db.SaveChangesAsync();
            return new { network, connected = row.SelectedId != "", needsChoice = row.SelectedId == "" };
        }
        catch (NetworkException e) { throw new ApiException(502, "network_failed", e.Message); }
    }

    async Task<Connection> Get(string network) { Check(network); return await Mine.SingleOrDefaultAsync(c => c.Network == network) ?? throw ApiException.NotFound("That connection"); }

    public async Task<object> Choices(string network)
    {
        var c = await Get(network);
        return Places(c).Select(p => new { p.Id, p.Name, p.Detail, p.AvatarUrl, p.CanPost, selected = p.Id == c.SelectedId });
    }

    public async Task Choose(string network, string id)
    {
        var c = await Get(network);
        if (!Places(c).Any(p => p.Id == id && p.CanPost)) throw ApiException.Bad("That choice is not available. Connect again.");
        c.SelectedId = id;
        await db.SaveChangesAsync();
    }

    public async Task Disconnect(string network)
    {
        var c = await Get(network);
        var secret = Places(c)[0].Secret;
        db.Remove(c);
        db.Log("connection.removed", network);
        await db.SaveChangesAsync();
        // Our copy is gone either way; telling the network too is a courtesy that may fail.
        try { await networks.Forget(network, secret); } catch (NetworkException) { }
    }

    /* ---------- using a login ---------- */

    async Task<T> With<T>(string network, Func<Place, Task<T>> work)
    {
        var c = await Mine.SingleOrDefaultAsync(c => c.Network == network);
        var places = c is null ? [] : Places(c);
        var place = places.Find(p => p.Id == c!.SelectedId) ?? throw new NetworkException("This account was disconnected.");
        var again = $"Your {Networks.Label(network)} login has expired. Reconnect the account and try again.";
        if (Lapsed(c!)) throw new NetworkException(again, true);
        try
        {
            if (await networks.Renew(network, place.Secret) is { } fresh)
            {
                foreach (var p in places) p.Secret = fresh;
                Keep(c!, places);
                await db.SaveChangesAsync();
            }
            return await work(place);
        }
        catch (NetworkException e) when (e.NeedsReconnect)
        {
            c!.Expired = true;
            await db.SaveChangesAsync();
            throw new NetworkException(again, true);
        }
    }

    public Task<Sent> Publish(string network, Outgoing post) => With(network, place => networks.Publish(network, place, post));

    /// <summary>What is on the account, at most five minutes old.</summary>
    public async Task<Activity> Read(string network)
    {
        Check(network);
        var c = await Mine.AsNoTracking().SingleOrDefaultAsync(c => c.Network == network && c.SelectedId != "") ?? throw ApiException.NotFound("That connection");
        var key = $"activity:{c.Id}:{c.SelectedId}:{c.ConnectedAt.Ticks}";
        if (cache.TryGetValue(key, out Activity? known)) return known!;
        var fresh = await With(network, place => networks.CanRead(network, place) ? networks.Read(network, place)
            : throw new NetworkException($"{Networks.Label(network)} does not let apps read posts from a personal profile."));
        return cache.Set(key, fresh, new MemoryCacheEntryOptions { AbsoluteExpirationRelativeToNow = TimeSpan.FromMinutes(5), Size = 100_000 });
    }

    public async Task<List<string>> Readable() => (await Mine.AsNoTracking().Where(c => c.SelectedId != "").ToListAsync())
        .Where(c => Places(c).Find(p => p.Id == c.SelectedId) is { } place && networks.CanRead(c.Network, place)).Select(c => c.Network).ToList();
}
