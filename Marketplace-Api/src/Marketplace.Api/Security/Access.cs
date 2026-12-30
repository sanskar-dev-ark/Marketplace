using System.Globalization;
using System.Net;
using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Security.Cryptography;
using System.Text;
using Marketplace.Api.Data;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.JsonWebTokens;
using Microsoft.IdentityModel.Tokens;

namespace Marketplace.Api.Security;

/// <summary>API keys for client apps' servers, and the short-lived tokens they swap them for.</summary>
public sealed class Access(MarketplaceDb db, Caller caller, Settings settings)
{
    public const string Issuer = "marketplace-api";
    public const string Admin = "admin", User = "user";

    /// <summary>A new key: "mk_{id}_{secret}", the id being known once the row is saved. It is shown once; we keep only the hash.</summary>
    public static (ApiKey Row, string Secret) NewKey(int clientId, string name, bool canAdmin, string allowedIps, DateTime? expiresAt)
    {
        var secret = Text.RandomUrlSafe(32);
        var row = new ApiKey { ClientId = clientId, Name = name, CanAdmin = canAdmin, AllowedIps = allowedIps, ExpiresAt = expiresAt, SecretHash = Hash(secret) };
        return (row, secret);
    }

    public static byte[] Hash(string value) => SHA256.HashData(Encoding.UTF8.GetBytes(value));

    /// <summary>Checks the X-Api-Key header and makes the request act for that client app.</summary>
    public async Task<ApiKey> RequireKey(HttpContext http)
    {
        // A key in a browser is a leaked key, so refuse it loudly while the developer is still testing.
        if (http.Request.Headers.ContainsKey("Origin")) throw new ApiException(403, "key_in_browser", "Never use the API key in a browser. Call this from your server and give the browser a token.");
        var parts = http.Request.Headers["X-Api-Key"].ToString().Split('_', 3);
        var id = 0;
        var row = parts.Length == 3 && parts[0] == "mk" && int.TryParse(parts[1], NumberStyles.None, CultureInfo.InvariantCulture, out id)
            ? await db.ApiKeys.Include(k => k.Client).SingleOrDefaultAsync(k => k.Id == id) : null;
        var matches = CryptographicOperations.FixedTimeEquals(Hash(parts.Length == 3 ? parts[2] : ""), row?.SecretHash ?? new byte[32]);
        if (row is null || !matches || !Usable(row)) throw new ApiException(401, "invalid_key", "The API key is missing, wrong, expired or revoked.");
        if (row.LastUsedAt is null || row.LastUsedAt < DateTime.UtcNow.AddMinutes(-10)) row.LastUsedAt = DateTime.UtcNow;
        caller.Become(row.ClientId);
        if (!From(row.AllowedIps, http.Connection.RemoteIpAddress))
        {
            // The right key in the wrong place may be a stolen one: leave a trace the owner can find, but not thousands.
            var recently = DateTime.UtcNow.AddMinutes(-10);
            if (!await db.Audit.AnyAsync(a => a.ClientId == row.ClientId && a.Action == "key.wrong_address" && a.At > recently)) db.Log("key.wrong_address", $"key {row.Id}");
            db.Entry(row).State = EntityState.Unchanged; // not a real use
            await db.SaveChangesAsync();
            throw new ApiException(403, "wrong_address", $"This API key may not be used from {caller.Ip}. The owner can add that address to the key.");
        }
        return row;
    }

    /// <summary>Checks addresses or ranges (203.0.113.7, 203.0.113.0/24, "*") and puts them in one line.</summary>
    public static string Addresses(string[]? list)
    {
        if (list is null || list.Length == 0) throw ApiException.Bad("\"allowedIps\" is required: the addresses of the servers that will use this key, e.g. [\"203.0.113.7\"], or [\"*\"] for anywhere.");
        if (list.FirstOrDefault(a => a != "*" && !(IPAddress.TryParse(a, out var ip) && ip.ToString() == a) && !(a.Contains('/') && IPNetwork.TryParse(a, out _))) is { } wrong)
            throw ApiException.Bad($"\"{Text.Cut(wrong, 60)}\" is not an address like 203.0.113.7 or a range like 203.0.113.0/24.");
        return Text.Line(string.Join(' ', list), 500, "allowedIps");
    }

    public static bool From(string allowed, IPAddress? address)
    {
        if (address is { IsIPv4MappedToIPv6: true }) address = address.MapToIPv4();
        return allowed.Split(' ', StringSplitOptions.RemoveEmptyEntries).Any(a => a == "*" || (address is not null && (a.Contains('/') ? IPNetwork.Parse(a).Contains(address) : IPAddress.Parse(a).Equals(address))));
    }

    static bool Usable(ApiKey key) => key.RevokedAt is null && (key.ExpiresAt is null || key.ExpiresAt > DateTime.UtcNow) && key.Client.Active;

    public (string Token, DateTime ExpiresAt) Issue(ApiKey key, EndUser user, string role)
    {
        var expires = DateTime.UtcNow.AddMinutes(settings.TokenMinutes);
        var token = new JsonWebTokenHandler().CreateToken(new SecurityTokenDescriptor
        {
            Issuer = Issuer, Audience = Issuer, Expires = expires,
            Claims = new Dictionary<string, object> { ["sub"] = user.Id.ToString(), ["client"] = key.ClientId.ToString(), ["key"] = key.Id.ToString(), ["role"] = role },
            SigningCredentials = new(new SymmetricSecurityKey(settings.SigningBytes), SecurityAlgorithms.HmacSha256)
        });
        return (token, expires);
    }

    public static void Configure(JwtBearerOptions options, Settings settings)
    {
        options.MapInboundClaims = false;
        options.TokenValidationParameters = new()
        {
            ValidIssuer = Issuer, ValidAudience = Issuer, ValidAlgorithms = [SecurityAlgorithms.HmacSha256],
            IssuerSigningKey = new SymmetricSecurityKey(settings.SigningBytes), ClockSkew = TimeSpan.FromSeconds(30), RoleClaimType = "role", NameClaimType = "sub"
        };
        options.Events = new() { OnTokenValidated = StillAllowed };
    }

    // A token dies with the key that made it, its client app and its person, not an hour later.
    static async Task StillAllowed(TokenValidatedContext context)
    {
        var claims = context.Principal!;
        var http = context.HttpContext;
        var db = http.RequestServices.GetRequiredService<MarketplaceDb>();
        var keyId = Id(claims, "key");
        var key = await db.ApiKeys.AsNoTracking().Include(k => k.Client).SingleOrDefaultAsync(k => k.Id == keyId);
        var userId = Id(claims, "sub");
        var isAdmin = claims.IsInRole(Admin);
        if (key is null || !Usable(key) || key.ClientId != Id(claims, "client") || (isAdmin && !key.CanAdmin)) { context.Fail("revoked"); return; }
        // A deleted person's token must not go on working, or save anything new.
        if (!await db.Users.IgnoreQueryFilters().AnyAsync(u => u.Id == userId && u.ClientId == key.ClientId)) { context.Fail("deleted"); return; }
        var origin = http.Request.Headers.Origin.ToString();
        if (origin != "" && !key.Client.AllowedOrigins.Split(' ').Contains(origin)) { context.Fail("origin"); return; }
        http.RequestServices.GetRequiredService<Caller>().Become(key.ClientId, userId, isAdmin);
    }

    static int Id(ClaimsPrincipal claims, string name) => int.TryParse(claims.FindFirstValue(name), NumberStyles.None, CultureInfo.InvariantCulture, out var id) ? id : 0;

    public static void RequireOwner(HttpContext http, Settings settings)
    {
        if (http.Request.Headers.ContainsKey("Origin") || !CryptographicOperations.FixedTimeEquals(Hash(http.Request.Headers["X-Owner-Key"].ToString()), Hash(settings.OwnerKey)))
            throw new ApiException(401, "invalid_key", "The owner key is missing or wrong.");
    }
}
