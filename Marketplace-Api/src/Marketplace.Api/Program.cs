using System.Net;
using System.Text.Json;
using System.Text.Json.Serialization;
using System.Threading.RateLimiting;
using Marketplace.Api;
using Marketplace.Api.Ai;
using Marketplace.Api.Data;
using Marketplace.Api.Designs;
using Marketplace.Api.Endpoints;
using Marketplace.Api.Posts;
using Marketplace.Api.Security;
using Marketplace.Api.Social;
using Marketplace.Api.Videos;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.AspNetCore.HttpOverrides;
using Microsoft.Data.SqlClient;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Caching.Memory;
using Microsoft.OpenApi;

var builder = WebApplication.CreateBuilder(args);
builder.Configuration.AddJsonFile("appsettings.Local.json", optional: true).AddEnvironmentVariables();
var settings = builder.Configuration.GetSection("Marketplace").Get<Settings>() ?? new();
var migrating = args.Contains("migrate");
if (!migrating) settings.Check(builder.Environment.IsProduction());

// The app's own login may only read and write rows. Changing tables needs the separate Migrations connection.
var connection = builder.Configuration.GetConnectionString(migrating ? "Migrations" : "Marketplace");
if (string.IsNullOrEmpty(connection)) throw new InvalidOperationException($"ConnectionStrings:{(migrating ? "Migrations" : "Marketplace")} is not set.");
if (builder.Environment.IsProduction() && !migrating)
{
    var sql = new SqlConnectionStringBuilder(connection);
    if (sql.UserID.Equals("sa", StringComparison.OrdinalIgnoreCase)) throw new InvalidOperationException("ConnectionStrings:Marketplace must use a login that can only read and write rows, not sa.");
    var here = sql.DataSource.Split(',', '\\')[0].Replace("tcp:", "") is "localhost" or "127.0.0.1" or "." or "(local)";
    if (!here && (sql.TrustServerCertificate || sql.Encrypt == SqlConnectionEncryptOption.Optional)) throw new InvalidOperationException("ConnectionStrings:Marketplace must use Encrypt=True without TrustServerCertificate when the database is on another machine.");
}

var services = builder.Services;
services.AddSingleton(settings);
services.AddDbContext<MarketplaceDb>(o => o.UseSqlServer(connection, sql => sql.ExecutionStrategy(d => new DeadlockRetry(d))));
services.AddScoped<Caller>();

if (migrating)
{
    using var host = builder.Build();
    using var scope = host.Services.CreateScope();
    await scope.ServiceProvider.GetRequiredService<MarketplaceDb>().Database.MigrateAsync();
    Console.WriteLine("The database is up to date.");
    return;
}

services.AddSingleton<Vault>().AddSingleton<PictureLinks>().AddSingleton<SafeHttp>().AddSingleton<Renderer>();
services.AddScoped<Access>().AddScoped<Workspace>().AddScoped<AiTasks>().AddScoped<Connector>();
services.AddMemoryCache(o => o.SizeLimit = 200 * 1024 * 1024);
services.AddHttpClient<OpenAi>(c => c.Timeout = TimeSpan.FromMinutes(4)).ConfigurePrimaryHttpMessageHandler(() => new SocketsHttpHandler { AllowAutoRedirect = false });
services.AddHttpClient<Networks>(c => c.Timeout = TimeSpan.FromMinutes(6)).ConfigurePrimaryHttpMessageHandler(() => new SocketsHttpHandler { AllowAutoRedirect = false }).RemoveAllLoggers(); // the addresses hold tokens
services.AddSingleton<Publisher>().AddHostedService(p => p.GetRequiredService<Publisher>());
services.AddSingleton<Cleaner>().AddHostedService(p => p.GetRequiredService<Cleaner>());

services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme).AddJwtBearer(o => Access.Configure(o, settings));
services.AddAuthorizationBuilder()
    .AddPolicy(Access.Admin, p => p.RequireAuthenticatedUser().RequireRole(Access.Admin))
    .AddPolicy(Access.User, p => p.RequireAuthenticatedUser().RequireRole(Access.User));

// Any site may try, but every request needs a token, and a token only works from its client app's own origins.
// No cookies are used, and X-Api-Key is left out on purpose: browsers must not send it.
services.AddCors(o => o.AddDefaultPolicy(p => p.AllowAnyOrigin().WithHeaders("Authorization", "Content-Type").WithMethods("GET", "POST", "PUT", "PATCH", "DELETE").SetPreflightMaxAge(TimeSpan.FromHours(1))));

services.AddRateLimiter(o =>
{
    static RateLimitPartition<string> PerMinute(string who, int limit) => RateLimitPartition.GetSlidingWindowLimiter(who, _ => new() { PermitLimit = limit, Window = TimeSpan.FromMinutes(1), SegmentsPerWindow = 6 });
    static string Person(HttpContext c) => c.User.FindFirst("sub")?.Value ?? Ip(c);
    static string Ip(HttpContext c) => c.Connection.RemoteIpAddress?.ToString() ?? "";
    o.AddPolicy("person", c => PerMinute(Person(c), settings.RequestsPerMinute));
    o.AddPolicy("ai", c => PerMinute("ai:" + Person(c), settings.AiRequestsPerMinute));
    o.AddPolicy("server", c => PerMinute(Ip(c), 600));
    o.AddPolicy("public", c => PerMinute("public:" + Ip(c), 600));
    o.OnRejected = async (context, cancel) =>
    {
        context.HttpContext.Response.StatusCode = 429;
        context.HttpContext.Response.Headers.RetryAfter = "30";
        await context.HttpContext.Response.WriteAsJsonAsync(new { error = new { code = "too_many_requests", message = "Too many requests. Wait a little and try again." } }, cancel);
    };
});

services.ConfigureHttpJsonOptions(o =>
{
    o.SerializerOptions.DefaultIgnoreCondition = JsonIgnoreCondition.WhenWritingNull;
    o.SerializerOptions.Converters.Add(new JsonStringEnumConverter(JsonNamingPolicy.CamelCase));
    o.SerializerOptions.MaxDepth = 16;
});
builder.WebHost.ConfigureKestrel(k => { k.AddServerHeader = false; k.Limits.MaxRequestBodySize = 1024 * 1024; });
services.Configure<ForwardedHeadersOptions>(o =>
{
    o.ForwardedHeaders = ForwardedHeaders.XForwardedFor | ForwardedHeaders.XForwardedProto;
    o.ForwardLimit = null; // goes back through trusted proxies only, and stops at the first address that is not one
    o.KnownIPNetworks.Clear();
    o.KnownProxies.Clear();
    foreach (var proxy in settings.TrustedProxies.Split(' ', StringSplitOptions.RemoveEmptyEntries)) o.KnownProxies.Add(IPAddress.Parse(proxy));
});
services.AddOpenApi(o => o.AddDocumentTransformer((doc, _, _) =>
{
    doc.Info = new() { Title = "Marketplace API", Version = "v1", Description = "Brand kits, templates, AI designs, social accounts and scheduled posts for your own app." };
    doc.Components ??= new();
    doc.Components.SecuritySchemes = new Dictionary<string, IOpenApiSecurityScheme>
    {
        ["token"] = new OpenApiSecurityScheme { Type = SecuritySchemeType.Http, Scheme = "bearer", Description = "From POST /v1/tokens. Safe to use in a browser." },
        ["apiKey"] = new OpenApiSecurityScheme { Type = SecuritySchemeType.ApiKey, In = ParameterLocation.Header, Name = "X-Api-Key", Description = "Your server only. Used for /v1/tokens and /v1/users." }
    };
    return Task.CompletedTask;
}));

var app = builder.Build();

if (settings.TrustedProxies != "") app.UseForwardedHeaders();
app.Use(async (http, next) =>
{
    http.RequestServices.GetRequiredService<Caller>().Ip = http.Connection.RemoteIpAddress?.ToString() ?? "";
    var headers = http.Response.Headers;
    headers.XContentTypeOptions = "nosniff";
    headers["Referrer-Policy"] = "no-referrer";
    headers.ContentSecurityPolicy = "default-src 'none'; frame-ancestors 'none'";
    headers.CacheControl = "no-store";
    try { await next(http); }
    catch (Exception e) when (!http.Response.HasStarted)
    {
        if (http.RequestAborted.IsCancellationRequested) return;
        var (status, code, message) = e switch
        {
            ApiException x => (x.Status, x.Code, x.Message),
            BadHttpRequestException x => (x.StatusCode, x.StatusCode == 413 ? "too_large" : "invalid_request", x.StatusCode == 413 ? "The request is too large." : "The request could not be read. Check the JSON and the parameters."),
            DbUpdateConcurrencyException => (409, "conflict", "This was changed by someone else at the same moment. Load it again."),
            DbUpdateException { InnerException: SqlException { Number: 2601 or 2627 } } => (409, "conflict", "This was already added at the same moment. Load it again."),
            _ => (500, "server_error", "Something went wrong on our side. Please try again.")
        };
        if (status == 500) app.Logger.LogError(e, "Unhandled error on {Method} {Path}", http.Request.Method, http.Request.Path);
        http.Response.StatusCode = status;
        await http.Response.WriteAsJsonAsync(new { error = new { code, message } });
    }
});
app.UseStatusCodePages(async context =>
{
    var response = context.HttpContext.Response;
    var (code, message) = response.StatusCode switch
    {
        401 => ("invalid_token", "The token is missing, wrong or expired. Get a new one from your server."),
        403 => ("not_allowed", "This token does not have the role for that."),
        404 => ("not_found", "There is nothing at this address."),
        413 => ("too_large", "The request is too large."),
        _ => ("invalid_request", "The request was refused.")
    };
    await response.WriteAsJsonAsync(new { error = new { code, message } });
});
if (app.Environment.IsProduction()) app.UseHsts();
app.UseRouting();
app.UseCors();
app.UseAuthentication();
app.UseRateLimiter();
app.UseAuthorization();

app.MapOpenApi();
app.MapGet("/health", async (MarketplaceDb db) => await db.Database.CanConnectAsync() ? Results.Ok(new { status = "ok" }) : Results.StatusCode(503)).ExcludeFromDescription();
ClientEndpoints.Map(app);
AdminEndpoints.Map(app);
UserEndpoints.Map(app);
PostEndpoints.Map(app);

// Pictures by signed link: <img> tags and the social networks cannot send a token.
app.MapGet("/media/{id:int}.jpg", async (int id, long until, string sig, HttpContext http, MarketplaceDb db, PictureLinks links) =>
{
    if (!links.Valid(id, until, sig)) throw new ApiException(403, "link_expired", "This picture link is not valid any more.");
    var media = await db.Media.IgnoreQueryFilters().AsNoTracking().Include(m => m.Content).SingleOrDefaultAsync(m => m.Id == id && m.ContentType != "video/mp4") ?? throw ApiException.NotFound("That picture");
    http.Response.Headers.CacheControl = "private, max-age=3600";
    http.Response.Headers["Cross-Origin-Resource-Policy"] = "cross-origin";
    return Results.Bytes(media.Content.Bytes, media.ContentType);
}).RequireRateLimiting("public").ExcludeFromDescription();

// A player asks for parts of a video; a network fetches all of it.
app.MapGet("/media/{id:int}.mp4", async (int id, long until, string sig, HttpContext http, MarketplaceDb db, PictureLinks links) =>
{
    if (!links.Valid(id, until, sig)) throw new ApiException(403, "link_expired", "This video link is not valid any more.");
    var video = await StoredVideo.Open(db, id) ?? throw ApiException.NotFound("That video");
    http.Response.Headers.CacheControl = "private, max-age=3600";
    http.Response.Headers["Cross-Origin-Resource-Policy"] = "cross-origin";
    return Results.Stream(video, "video/mp4", enableRangeProcessing: true);
}).RequireRateLimiting("public").ExcludeFromDescription();

app.MapGet("/previews/{templateId:int}/{kitId:int}.jpg", async (int templateId, int kitId, string v, long until, string sig, HttpContext http, MarketplaceDb db, PictureLinks links, Caller caller, IMemoryCache cache, IServiceProvider scope, CancellationToken cancel) =>
{
    if (!links.ValidPreview(templateId, kitId, v, until, sig)) throw new ApiException(403, "link_expired", "This picture link is not valid any more.");
    var template = await db.Templates.IgnoreQueryFilters().AsNoTracking().SingleOrDefaultAsync(t => t.Id == templateId, cancel) ?? throw ApiException.NotFound("That template");
    caller.Become(template.ClientId);
    var kit = kitId == 0 ? null : await db.BrandKits.AsNoTracking().SingleOrDefaultAsync(b => b.Id == kitId, cancel) ?? throw ApiException.NotFound("That brand kit");
    if (kit is not null) caller.Become(kit.ClientId, kit.UserId);
    var key = $"preview:{templateId}:{Convert.ToHexString(template.Version)}:{kitId}:{(kit is null ? "" : Convert.ToHexString(kit.Version))}";
    if (!cache.TryGetValue(key, out byte[]? picture))
    {
        var work = scope.GetRequiredService<Workspace>();
        picture = await work.Draw(Design.FromJson(template.DesignJson), kit is null ? Workspace.Sample : await work.Look(kit), 540, cancel);
        cache.Set(key, picture, new MemoryCacheEntryOptions { Size = picture.Length, SlidingExpiration = TimeSpan.FromHours(2) });
    }
    http.Response.Headers.CacheControl = "private, max-age=600";
    http.Response.Headers["Cross-Origin-Resource-Policy"] = "cross-origin";
    return Results.Bytes(picture!, "image/jpeg");
}).RequireRateLimiting("public").ExcludeFromDescription();

app.Run();

public partial class Program;
