using Marketplace.Api.Security;
using Microsoft.Extensions.DependencyInjection;
using System.Net;
using System.Text;
using Audience = Marketplace.Api.Data.Audience;
using MarketplaceDb = Marketplace.Api.Data.MarketplaceDb;
using static System.Net.Http.HttpMethod;

namespace Marketplace.Tests;

public class AccessTests
{
    [Fact]
    public async Task Nothing_opens_without_the_right_key()
    {
        var app = await App.Get();
        var tenant = await app.NewTenant();
        foreach (var headers in new (string, string)[][] { [], [("X-Owner-Key", "wrong")], [("X-Owner-Key", "")], [("X-Api-Key", tenant.Key)], [("X-Owner-Key", App.OwnerKey), ("Origin", "https://app.example.com")] })
            Assert.Equal(HttpStatusCode.Unauthorized, (await app.Send(Get, "/v1/owner/clients", null, headers)).Status);

        foreach (var key in new[] { "", "mk", "mk_x_y", tenant.Key[..^1] + (tenant.Key[^1] == 'A' ? 'B' : 'A'), "mk_999999_abc", App.OwnerKey })
            Assert.Equal(HttpStatusCode.Unauthorized, (await app.Send(Post, "/v1/tokens", new { userId = "a" }, ("X-Api-Key", key))).Status);

        var browser = await app.Send(Post, "/v1/tokens", new { userId = "a" }, ("X-Api-Key", tenant.Key), ("Origin", "https://app.example.com"));
        Assert.Equal((HttpStatusCode.Forbidden, "key_in_browser"), (browser.Status, browser.Body!["error"]!["code"]!.ToString()));
        Assert.Equal(HttpStatusCode.Unauthorized, (await app.Send(Get, "/v1/brand-kits", null, ("X-Api-Key", tenant.Key))).Status);
        Assert.Equal(HttpStatusCode.Unauthorized, (await app.Send(Get, "/v1/brand-kits")).Status);
    }

    /// <summary>Walks every route the app has, so a new endpoint that forgets its lock fails here.</summary>
    [Fact]
    public async Task Every_route_is_locked()
    {
        var app = await App.Get();
        var open = new HashSet<string> { "/health", "/openapi/{documentName}.json", "/oauth/{network}/callback", "/media/{id:int}.jpg", "/media/{id:int}.mp4", "/previews/{templateId:int}/{kitId:int}.jpg" };
        var routes = app.Factory.Services.GetServices<Microsoft.AspNetCore.Routing.EndpointDataSource>().SelectMany(s => s.Endpoints).OfType<Microsoft.AspNetCore.Routing.RouteEndpoint>().ToList();
        var checkedRoutes = 0;
        foreach (var route in routes)
        {
            var pattern = route.RoutePattern.RawText!;
            if (open.Contains("/" + pattern.TrimStart('/'))) continue;
            var path = System.Text.RegularExpressions.Regex.Replace(pattern, @"\{[^}]*int\}", "999999").Replace("{network}", "facebook").Replace("{userId}", "u").Replace("{elementId}", "e");
            foreach (var method in route.Metadata.GetMetadata<Microsoft.AspNetCore.Routing.HttpMethodMetadata>()!.HttpMethods)
            {
                var (status, _, _) = await app.Send(new HttpMethod(method), path + (pattern.Contains("calendar") ? "?from=2026-01-01&to=2026-01-02" : ""), method == "GET" ? null : new { });
                Assert.True(status == HttpStatusCode.Unauthorized, $"{method} {pattern} answered {status} without a key or token");
                checkedRoutes++;
            }
        }
        Assert.True(checkedRoutes > 50, $"only {checkedRoutes} routes were checked");
    }

    [Fact]
    public async Task Roles_do_not_mix()
    {
        var app = await App.Get();
        var tenant = await app.NewTenant();
        var user = await tenant.Person("u");
        var admin = await tenant.Person("a", "admin");
        await user.Fails(403, "not_allowed", Get, "/v1/admin/templates");
        await user.Fails(403, "not_allowed", Post, "/v1/admin/audiences", new { name = "x" });
        await admin.Fails(403, "not_allowed", Get, "/v1/brand-kits");

        var weak = await app.Owner(Post, $"/clients/{tenant.Id}/keys", new { name = "users only", allowedIps = new[] { "127.0.0.1" } });
        var refused = await app.Send(Post, "/v1/tokens", new { userId = "a", role = "admin" }, ("X-Api-Key", weak["key"]!.ToString()));
        Assert.Equal(HttpStatusCode.Forbidden, refused.Status);
        Assert.Equal(HttpStatusCode.OK, (await app.Send(Post, "/v1/tokens", new { userId = "a" }, ("X-Api-Key", weak["key"]!.ToString()))).Status);
        Assert.Equal(HttpStatusCode.BadRequest, (await tenant.Server(Post, "/v1/tokens", new { userId = "a", role = "owner" })).Status);
    }

    [Fact]
    public async Task Tokens_cannot_be_forged_and_die_with_their_key()
    {
        var app = await App.Get();
        var tenant = await app.NewTenant();
        var user = await tenant.Person("u");
        await user.Get("/v1/brand-kits");

        var parts = user.Token.Split('.');
        static string B64(string s) => Convert.ToBase64String(Encoding.UTF8.GetBytes(s)).TrimEnd('=').Replace('+', '-').Replace('/', '_');
        var claims = Encoding.UTF8.GetString(Convert.FromBase64String(parts[1].Replace('-', '+').Replace('_', '/').PadRight((parts[1].Length + 3) / 4 * 4, '=')));
        var asAdmin = B64(claims.Replace("\"role\":\"user\"", "\"role\":\"admin\""));
        Assert.NotEqual(parts[1], asAdmin);
        foreach (var forged in new[] { $"{parts[0]}.{asAdmin}.{parts[2]}", $"{B64("{\"alg\":\"none\",\"typ\":\"JWT\"}")}.{asAdmin}.", $"{B64("{\"alg\":\"none\",\"typ\":\"JWT\"}")}.{parts[1]}." })
            Assert.Equal(HttpStatusCode.Unauthorized, (await app.Send(Get, "/v1/admin/templates", null, ("Authorization", "Bearer " + forged))).Status);

        Assert.Equal(HttpStatusCode.Unauthorized, (await app.Send(Get, "/v1/brand-kits", null, ("Authorization", "Bearer " + user.Token), ("Origin", "https://evil.example.com"))).Status);
        Assert.Equal(HttpStatusCode.OK, (await app.Send(Get, "/v1/brand-kits", null, ("Authorization", "Bearer " + user.Token), ("Origin", "https://app.example.com"))).Status);

        await app.Owner(Patch, $"/clients/{tenant.Id}", new { active = false });
        await user.Fails(401, "invalid_token", Get, "/v1/brand-kits");
        await app.Owner(Patch, $"/clients/{tenant.Id}", new { active = true });
        await user.Get("/v1/brand-kits");
        await app.Owner(Delete, $"/keys/{tenant.KeyId}");
        await user.Fails(401, "invalid_token", Get, "/v1/brand-kits");
        Assert.Equal(HttpStatusCode.Unauthorized, (await tenant.Server(Post, "/v1/tokens", new { userId = "u" })).Status);
    }

    [Fact]
    public async Task One_client_app_never_sees_another()
    {
        var app = await App.Get();
        var (a, b) = (await app.NewTenant(), await app.NewTenant());
        var adminA = await a.Person("same-id", "admin");
        var adminB = await b.Person("same-id", "admin");
        var userA = await a.Branded("same-id");
        var userB = await b.Branded("same-id");
        var neighbour = await a.Branded("neighbour");

        var audience = (await adminA.Post("/v1/admin/audiences", new { name = "Parents" }))["id"]!.GetValue<int>();
        var template = (await adminA.Post("/v1/admin/templates", new { name = "T", design = TestPictures.Design(), published = true, audienceId = audience }))["id"]!.ToString();
        var draft = (await adminA.Post("/v1/admin/templates", new { name = "D", design = TestPictures.Design() }))["id"]!.ToString();
        var kit = (await userA.Get("/v1/brand-kits"))[0]!["id"]!.ToString();
        var post = (await userA.Post("/v1/posts", new { caption = "mine", design = TestPictures.Design() }))["id"]!.ToString();
        var picture = await userA.Post("/v1/media", TestPictures.Png(50, 50));
        var libraryPicture = await adminA.Post("/v1/admin/media", TestPictures.Png(50, 50));

        await adminB.Fails(404, "not_found", Get, $"/v1/admin/templates/{template}");
        await adminB.Fails(404, "not_found", Patch, $"/v1/admin/templates/{template}", new { name = "stolen" });
        await adminB.Fails(404, "not_found", Delete, $"/v1/admin/templates/{template}");
        await adminB.Fails(404, "not_found", Delete, $"/v1/admin/audiences/{audience}");
        await adminB.Fails(404, "not_found", Post, "/v1/admin/templates", new { name = "x", design = TestPictures.Design(), audienceId = audience });
        await adminB.Fails(404, "not_found", Post, "/v1/admin/render", new { design = TestPictures.Design(picture: libraryPicture["src"]!.ToString()) });
        Assert.Empty((await adminB.Get("/v1/admin/audiences")).AsArray());
        await userB.Fails(404, "not_found", Post, "/v1/designs/from-template", new { templateId = template });
        Assert.Equal(0, (int)(await userB.Get("/v1/templates"))["total"]!);

        foreach (var other in new[] { userB, neighbour })
        {
            await other.Fails(404, "not_found", Get, $"/v1/brand-kits/{kit}");
            await other.Fails(404, "not_found", Patch, $"/v1/brand-kits/{kit}", new { name = "stolen" });
            await other.Fails(404, "not_found", Delete, $"/v1/brand-kits/{kit}");
            await other.Fails(404, "not_found", Post, "/v1/designs/render", new { design = TestPictures.Design(), brandKitId = kit });
            await other.Fails(404, "not_found", Get, $"/v1/posts/{post}");
            await other.Fails(404, "not_found", Put, $"/v1/posts/{post}", new { caption = "stolen" });
            await other.Fails(404, "not_found", Delete, $"/v1/posts/{post}");
            await other.Fails(404, "not_found", Delete, $"/v1/media/{picture["id"]}");
            await other.Fails(404, "not_found", Post, "/v1/designs/render", new { design = TestPictures.Design(picture: picture["src"]!.ToString()) });
            await other.Fails(404, "not_found", Patch, $"/v1/brand-kits/{(await other.Get("/v1/brand-kits"))[0]!["id"]}", new { logoMediaId = (int)picture["id"]! });
            Assert.Equal(0, (int)(await other.Get("/v1/posts"))["total"]!);
        }
        await userA.Fails(404, "not_found", Post, "/v1/designs/from-template", new { templateId = draft });
        await adminA.Fails(404, "not_found", Post, "/v1/admin/render", new { design = TestPictures.Design(picture: picture["src"]!.ToString()) });

        // The database layer refuses too, even if an endpoint forgot to check.
        using var scope = app.Factory.Services.CreateScope();
        scope.ServiceProvider.GetRequiredService<Caller>().Become(int.Parse(b.Id));
        var db = scope.ServiceProvider.GetRequiredService<MarketplaceDb>();
        db.Add(new Audience { ClientId = int.Parse(a.Id), Name = "smuggled" });
        await Assert.ThrowsAsync<InvalidOperationException>(() => db.SaveChangesAsync());
    }

    [Fact]
    public async Task Picture_links_cannot_be_changed_or_reused_for_another_picture()
    {
        var app = await App.Get();
        var user = await (await app.NewTenant()).Branded("u");
        var one = (await user.Post("/v1/media", TestPictures.Png(50, 50)))["url"]!.ToString();
        var two = (await user.Post("/v1/media", TestPictures.Png(60, 60)))["url"]!.ToString();
        Assert.Equal(HttpStatusCode.OK, (await app.Send(Get, one)).Status);
        Assert.Equal(HttpStatusCode.Forbidden, (await app.Send(Get, one.Split('?')[0] + "?" + two.Split('?')[1])).Status);
        Assert.Equal(HttpStatusCode.Forbidden, (await app.Send(Get, one.Replace("until=", "until=9"))).Status);
        Assert.Equal(HttpStatusCode.BadRequest, (await app.Send(Get, one.Split('?')[0])).Status);
    }
}
