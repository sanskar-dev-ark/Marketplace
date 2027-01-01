using System.Net;
using System.Net.Http.Headers;
using System.Net.Http.Json;
using System.Text.Json;
using System.Text.Json.Nodes;
using Marketplace.Api.Data;
using Marketplace.Api.Security;
using Microsoft.AspNetCore.Builder;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.Data.SqlClient;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.DependencyInjection;
using SkiaSharp;

namespace Marketplace.Tests;

/// <summary>The real API on a real SQL Server, in a database made for this run and dropped after it. Shared by all tests;
/// each test makes its own client app, so they can run side by side.</summary>
public sealed class App
{
    public const string OwnerKey = "test-owner-key-0123456789-0123456789";
    static readonly Lazy<Task<App>> shared = new(Create);
    public static Task<App> Get() => shared.Value;

    public Fakes Fakes { get; private set; } = null!;
    public WebApplicationFactory<Program> Factory { get; private set; } = null!;
    public HttpClient Http { get; private set; } = null!;
    public string AdminSql { get; private set; } = "";

    static async Task<App> Create()
    {
        var root = AppContext.BaseDirectory;
        while (!File.Exists(Path.Combine(root, "Marketplace.slnx"))) root = Path.GetDirectoryName(root)!;
        var local = JsonNode.Parse(File.ReadAllText(Path.Combine(root, "src/Marketplace.Api/appsettings.Local.json")))!["ConnectionStrings"]!;
        var name = "marketplace_test_" + Guid.NewGuid().ToString("N")[..8];
        var app = new App { Fakes = await Fakes.Start(), AdminSql = new SqlConnectionStringBuilder(local["Migrations"]!.ToString()) { InitialCatalog = name }.ConnectionString };

        await using (var db = new MarketplaceDb(new DbContextOptionsBuilder<MarketplaceDb>().UseSqlServer(app.AdminSql).Options, new Caller()))
        {
            await db.Database.MigrateAsync();
            // The API runs with the same limited login as in real use.
            await db.Database.ExecuteSqlRawAsync("CREATE USER marketplace_app FOR LOGIN marketplace_app; ALTER ROLE db_datareader ADD MEMBER marketplace_app; ALTER ROLE db_datawriter ADD MEMBER marketplace_app;");
        }
        // A run that was cut off leaves its database behind. Clear away the old ones that nobody uses.
        await using (var sql = new SqlConnection(new SqlConnectionStringBuilder(app.AdminSql) { InitialCatalog = "master" }.ConnectionString))
        {
            await sql.OpenAsync();
            await using var clear = new SqlCommand("""
                DECLARE @sql nvarchar(max) = N'';
                SELECT @sql += N'DROP DATABASE ' + QUOTENAME(d.name) + N';' FROM sys.databases d WHERE d.name LIKE 'marketplace[_]test[_]%' AND LEN(d.name) = 25
                    AND d.create_date < DATEADD(minute, -10, GETDATE()) AND NOT EXISTS (SELECT 1 FROM sys.dm_exec_sessions s WHERE s.database_id = d.database_id);
                EXEC (@sql);
                """, sql);
            await clear.ExecuteNonQueryAsync();
        }
        AppDomain.CurrentDomain.ProcessExit += (_, _) =>
        {
            SqlConnection.ClearAllPools();
            using var sql = new SqlConnection(new SqlConnectionStringBuilder(app.AdminSql) { InitialCatalog = "master" }.ConnectionString);
            sql.Open();
            using var drop = new SqlCommand($"ALTER DATABASE [{name}] SET SINGLE_USER WITH ROLLBACK IMMEDIATE; DROP DATABASE [{name}]", sql);
            drop.ExecuteNonQuery();
        };
        foreach (var (key, value) in new Dictionary<string, string>
        {
            ["ConnectionStrings__Marketplace"] = new SqlConnectionStringBuilder(local["Marketplace"]!.ToString()) { InitialCatalog = name }.ConnectionString,
            ["Marketplace__PublicUrl"] = "http://localhost", ["Marketplace__OwnerKey"] = OwnerKey, ["Marketplace__AllowPrivateAddresses"] = "true",
            ["Marketplace__OpenAi__ApiKey"] = "fake", ["Marketplace__OpenAi__BaseUrl"] = app.Fakes.Url + "/openai", ["Marketplace__Social__FakeBase"] = app.Fakes.Url, ["Marketplace__Social__InstagramPollMs"] = "1", ["Marketplace__Social__LinkedInPollMs"] = "1",
            ["Marketplace__Social__MetaAppId"] = "m", ["Marketplace__Social__MetaAppSecret"] = "ms", ["Marketplace__Social__InstagramAppId"] = "i", ["Marketplace__Social__InstagramAppSecret"] = "is",
            ["Marketplace__Social__LinkedInClientId"] = "l", ["Marketplace__Social__LinkedInClientSecret"] = "ls", ["Marketplace__Social__GoogleClientId"] = "g", ["Marketplace__Social__GoogleClientSecret"] = "gs"
        }) Environment.SetEnvironmentVariable(key, value);
        app.Factory = new WebApplicationFactory<Program>().WithWebHostBuilder(b => b.ConfigureServices(s => s.AddSingleton<IStartupFilter, Addresses>()));
        app.Http = app.Factory.CreateClient(new() { AllowAutoRedirect = false });
        return app;
    }

    /// <summary>Straight to the database, for setting up or checking what the API does not show.</summary>
    public async Task<int> Sql(FormattableString sql)
    {
        await using var db = new MarketplaceDb(new DbContextOptionsBuilder<MarketplaceDb>().UseSqlServer(AdminSql).Options, new Caller());
        return await db.Database.ExecuteSqlInterpolatedAsync(sql);
    }

    public async Task<T> Value<T>(FormattableString sql)
    {
        await using var db = new MarketplaceDb(new DbContextOptionsBuilder<MarketplaceDb>().UseSqlServer(AdminSql).Options, new Caller());
        return (await db.Database.SqlQuery<T>(sql).ToListAsync()).Single();
    }

    public async Task<(HttpStatusCode Status, JsonNode? Body, HttpResponseMessage Raw)> Send(HttpMethod method, string path, object? body = null, params (string, string)[] headers)
    {
        using var request = new HttpRequestMessage(method, path);
        if (body is byte[] bytes) request.Content = new ByteArrayContent(bytes);
        else if (body is not null) request.Content = JsonContent.Create(body);
        foreach (var (k, v) in headers) request.Headers.TryAddWithoutValidation(k, v);
        var response = await Http.SendAsync(request);
        var text = response.Content.Headers.ContentType?.MediaType == "application/json" ? await response.Content.ReadAsStringAsync() : "";
        Assert.DoesNotContain("SECRET-", text); // no answer may ever carry a social login
        return (response.StatusCode, text == "" ? null : JsonNode.Parse(text), response);
    }

    public async Task<JsonNode> Owner(HttpMethod method, string path, object? body = null)
    {
        var (status, json, _) = await Send(method, "/v1/owner" + path, body, ("X-Owner-Key", OwnerKey));
        Assert.True((int)status < 300, $"{status} {json}");
        return json ?? new JsonObject();
    }

    public async Task<Tenant> NewTenant(object? more = null)
    {
        var input = JsonSerializer.SerializeToNode(more ?? new { })!.AsObject();
        input["name"] = "Client";
        input["allowedOrigins"] = new JsonArray("https://app.example.com");
        var id = (await Owner(HttpMethod.Post, "/clients", input))["id"]!.ToString();
        var key = await Owner(HttpMethod.Post, $"/clients/{id}/keys", new { name = "main", canAdmin = true, allowedIps = new[] { "127.0.0.1" } });
        return new(this, id, key["key"]!.ToString(), key["id"]!.ToString());
    }
}

/// <summary>The test server has no network, so requests get an address here: this computer's, unless a test names another.</summary>
sealed class Addresses : IStartupFilter
{
    public Action<IApplicationBuilder> Configure(Action<IApplicationBuilder> next) => app =>
    {
        app.Use(async (http, go) => { http.Connection.RemoteIpAddress = IPAddress.Parse(http.Request.Headers["X-Test-Ip"] is [{ } ip, ..] ? ip : "127.0.0.1"); await go(http); });
        next(app);
    };
}

public sealed class Tenant(App app, string id, string key, string keyId)
{
    public string Id => id;
    public string Key => key;
    public string KeyId => keyId;
    public Task<(HttpStatusCode Status, JsonNode? Body, HttpResponseMessage Raw)> Server(HttpMethod method, string path, object? body = null) => app.Send(method, path, body, ("X-Api-Key", key));

    public async Task<Person> Person(string userId, string role = "user")
    {
        var (status, body, _) = await Server(HttpMethod.Post, "/v1/tokens", new { userId, role });
        Assert.True(status == HttpStatusCode.OK, $"{status} {body}");
        return new(app, body!["token"]!.ToString());
    }

    /// <summary>A user who already has a brand kit.</summary>
    public async Task<Person> Branded(string userId, string name = "Sunrise Bakery")
    {
        var person = await Person(userId);
        await person.Ok(HttpMethod.Post, "/v1/brand-kits", new { name, tagline = "Fresh daily", description = "We bake bread.", primaryColor = "#AA3300" });
        return person;
    }
}

public sealed class Person(App app, string token)
{
    public string Token => token;
    public Task<(HttpStatusCode Status, JsonNode? Body, HttpResponseMessage Raw)> Send(HttpMethod method, string path, object? body = null) => app.Send(method, path, body, ("Authorization", "Bearer " + token));

    public async Task<JsonNode> Ok(HttpMethod method, string path, object? body = null)
    {
        var (status, json, _) = await Send(method, path, body);
        Assert.True((int)status < 300, $"{method} {path}: {status} {json}");
        return json ?? new JsonObject();
    }
    public Task<JsonNode> Get(string path) => Ok(HttpMethod.Get, path);
    public Task<JsonNode> Post(string path, object? body = null) => Ok(HttpMethod.Post, path, body);

    public async Task Fails(int status, string code, HttpMethod method, string path, object? body = null)
    {
        var answer = await Send(method, path, body);
        Assert.True((int)answer.Status == status && answer.Body?["error"]?["code"]?.ToString() == code, $"{method} {path}: expected {status} {code}, got {(int)answer.Status} {answer.Body}");
    }

    /// <summary>The whole sign-in, as a browser would do it.</summary>
    public async Task<JsonNode> Connect(string network, string code)
    {
        var (state, back) = await SignIn(network, code);
        return await Post($"/v1/connections/{network}/finish", new { state, code = System.Web.HttpUtility.ParseQueryString(back.Query)["code"] });
    }

    public async Task<(string State, Uri Back)> SignIn(string network, string code)
    {
        var url = new Uri((await Post($"/v1/connections/{network}/start", new { returnUrl = "https://app.example.com/social?tab=1" }))["signInUrl"]!.ToString());
        var state = System.Web.HttpUtility.ParseQueryString(url.Query)["state"]!;
        var (status, _, raw) = await app.Send(HttpMethod.Get, $"/oauth/{network}/callback?state={state}&code={code}");
        Assert.Equal(HttpStatusCode.Found, status);
        return (state, raw.Headers.Location!);
    }

    public async Task<JsonNode> Finished(string postId)
    {
        for (var i = 0; i < 150; i++)
        {
            var post = await Get($"/v1/posts/{postId}");
            if (post["status"]!.ToString() is not ("scheduled" or "publishing")) return post;
            await Task.Delay(100);
        }
        throw new TimeoutException("The post was not published.");
    }
}

/// <summary>MP4 files with an index as the browser writes it, and no real pictures: only the index is looked at.</summary>
public static class TestVideos
{
    static byte[] Box(string name, params byte[][] inside)
    {
        var length = 8 + inside.Sum(x => x.Length);
        return [(byte)(length >> 24), (byte)(length >> 16), (byte)(length >> 8), (byte)length, .. System.Text.Encoding.Latin1.GetBytes(name), .. inside.SelectMany(x => x)];
    }
    static byte[] Int(params int[] values) => [.. values.SelectMany(v => new[] { (byte)(v >> 24), (byte)(v >> 16), (byte)(v >> 8), (byte)v })];
    static byte[] Name(string name) => System.Text.Encoding.Latin1.GetBytes(name);
    static byte[] Track(string kind, string codec, int w, int h) => Box("trak", Box("tkhd", new byte[76], Int(w << 16, h << 16)),
        Box("mdia", Box("hdlr", Int(0, 0), Name(kind), new byte[13]), Box("minf", Box("stbl", Box("stsd", Int(0, 1), Box(codec, new byte[70]))))));

    public static byte[] Mp4(int w = 720, int h = 1280, double seconds = 15, string codec = "avc1", string sound = "mp4a", bool fragments = false, bool indexLast = false, int size = 5_000_000)
    {
        var index = Box("moov", [Box("mvhd", Int(0, 0, 0, 1000, (int)(seconds * 1000)), new byte[80]), Track("soun", sound, 0, 0), Track("vide", codec, w, h), .. fragments ? new[] { Box("mvex", new byte[8]) } : []]);
        var pictures = new byte[size];
        new Random(5).NextBytes(pictures);
        var data = Box("mdat", pictures);
        return [.. Box("ftyp", Name("isom"), Int(512)), .. indexLast ? data : index, .. indexLast ? index : data];
    }
}

public static class TestPictures
{
    static byte[] Make(int w, int h, SKEncodedImageFormat format)
    {
        using var bitmap = new SKBitmap(w, h);
        bitmap.Erase(SKColors.Teal);
        using var image = SKImage.FromBitmap(bitmap);
        return image.Encode(format, 90).ToArray();
    }
    public static byte[] Png(int w, int h) => Make(w, h, SKEncodedImageFormat.Png);
    public static byte[] Jpeg(int w, int h) => Make(w, h, SKEncodedImageFormat.Jpeg);

    public static object Design(string headline = "Fresh bread today", string? picture = null) => new
    {
        background = new { type = picture is null ? "solid" : "picture", color = "primary", scrim = 0.5, src = picture },
        elements = new object[]
        {
            new { id = "shape", type = "shape", shape = "circle", x = 700, y = -100, w = 500, h = 500, color = "secondary", opacity = 0.3 },
            new { id = "head", type = "text", role = "headline", text = headline, x = 64, y = 300, w = 900, h = 300, size = 96, color = "white" },
            new { id = "when", type = "text", role = "detail", text = "9 AM to 1 PM", x = 64, y = 640, w = 900, h = 70, color = "white" },
            new { id = "logo", type = "brand", x = 64, y = 880, w = 700, h = 120 }
        }
    };
}
