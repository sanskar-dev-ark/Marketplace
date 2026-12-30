using System.Net;
using System.Text.Json.Nodes;
using static System.Net.Http.HttpMethod;

namespace Marketplace.Tests;

public class BrandTests
{
    [Fact]
    public async Task Details_pushed_by_the_client_app_become_a_brand_kit()
    {
        var app = await App.Get();
        var tenant = await app.NewTenant();
        var user = await tenant.Person("clinic-7");
        await user.Fails(409, "no_profile_url", Post, "/v1/brand-kits/from-profile");
        await user.Fails(409, "brand_kit_required", Post, "/v1/designs/render", new { design = TestPictures.Design() });

        var logo = Convert.ToBase64String(TestPictures.Png(900, 300));
        for (var i = 0; i < 2; i++) // sent at every sign-in: still one copy of the logo
            Assert.Equal(HttpStatusCode.OK, (await tenant.Server(Put, "/v1/users/clinic-7", new { name = "City Clinic", tagline = "Care", description = "Family doctor", primaryColor = "#112233", logoBase64 = logo })).Status);
        Assert.Equal(1, await app.Value<int>($"SELECT COUNT(*) AS Value FROM Media WHERE ClientId = {tenant.Id}"));
        Assert.Equal(HttpStatusCode.BadRequest, (await tenant.Server(Put, "/v1/users/clinic-7", new { primaryColor = "red" })).Status);
        Assert.Equal(HttpStatusCode.BadRequest, (await tenant.Server(Put, "/v1/users/clinic-7", new { logoBase64 = Convert.ToBase64String("<svg onload=alert(1)>"u8) })).Status);

        var kit = await user.Post("/v1/brand-kits/from-profile");
        Assert.Equal(("City Clinic", "#112233", "#1171EF", true), (kit["name"]!.ToString(), kit["primaryColor"]!.ToString(), kit["secondaryColor"]!.ToString(), (bool)kit["isDefault"]!));
        Assert.Equal(HttpStatusCode.OK, (await app.Send(Get, kit["logoUrl"]!.ToString())).Status);

        var second = await user.Post("/v1/brand-kits", new { name = "Other", isDefault = true });
        Assert.Equal(second["id"]!.ToString(), Assert.Single((await user.Get("/v1/brand-kits")).AsArray(), k => (bool)k!["isDefault"]!)!["id"]!.ToString());
        await user.Ok(Delete, $"/v1/brand-kits/{second["id"]}");
        Assert.True((bool)(await user.Get($"/v1/brand-kits/{kit["id"]}"))["isDefault"]!);
        await user.Fails(400, "invalid_request", Post, "/v1/brand-kits", new { name = " " });

        // Leaving: everything goes.
        await user.Connect("google_business", "leaver");
        await user.Post("/v1/posts", new { caption = "x", design = TestPictures.Design() });
        Assert.Equal(HttpStatusCode.NoContent, (await tenant.Server(Delete, "/v1/users/clinic-7")).Status);
        Assert.Equal(0, await app.Value<int>($"SELECT (SELECT COUNT(*) FROM Media WHERE ClientId = {tenant.Id}) + (SELECT COUNT(*) FROM Posts WHERE ClientId = {tenant.Id}) + (SELECT COUNT(*) FROM Connections WHERE ClientId = {tenant.Id}) + (SELECT COUNT(*) FROM Users WHERE ClientId = {tenant.Id}) AS Value"));
        Assert.Contains("SECRET-refresh-leaver", app.Fakes.Revoked);
    }

    [Fact]
    public async Task Details_can_be_fetched_from_the_client_app()
    {
        var app = await App.Get();
        var tenant = await app.NewTenant(new { profileUrl = app.Fakes.Url + "/profile/{userId}", profileKeyHeader = "X-Internal", profileKey = "profile-key", profileFields = new { name = "data.clinicName", description = "data.about", primaryColor = "data.colour", logoUrl = "data.logo" } });
        var user = await tenant.Person("a/../b"); // an id cannot reach another address
        var profile = await user.Get("/v1/profile");
        Assert.Equal(("Pulled a/../b", "We repair bicycles."), (profile["name"]!.ToString(), profile["description"]!.ToString()));
        Assert.NotNull(profile["logoUrl"]);
        Assert.Equal("Pulled a/../b", (await user.Post("/v1/brand-kits/from-profile"))["name"]!.ToString());

        var shown = await app.Owner(Get, "/clients");
        Assert.DoesNotContain("profile-key", shown.ToJsonString());
        Assert.Equal(0, await app.Value<int>($"SELECT COUNT(*) AS Value FROM Clients WHERE ProfileKeyEncrypted LIKE '%profile-key%'"));
        foreach (var bad in new object[] { new { name = "x", profileUrl = "https://{userId}.example.com/" }, new { name = "x", profileUrl = "https://example.com/me" }, new { name = "x", profileUrl = "file:///etc/passwd?{userId}" }, new { name = "x", allowedOrigins = new[] { "https://a.com/path" } }, new { name = "x", allowedOrigins = new[] { "*" } }, new { name = "x", allowedOrigins = new[] { "http://a.com" } } })
            Assert.Equal(HttpStatusCode.BadRequest, (await app.Send(Post, "/v1/owner/clients", bad, ("X-Owner-Key", App.OwnerKey))).Status);
    }
}

public class DesignTests
{
    static async Task<JsonNode> Library(Person admin, string name, object? more = null) => await admin.Post("/v1/admin/templates", new { name, type = "Offer", published = true, design = more ?? TestPictures.Design() });

    [Fact]
    public async Task Admin_generates_edits_every_element_and_publishes()
    {
        var app = await App.Get();
        var tenant = await app.NewTenant();
        var admin = await tenant.Person("staff", "admin");
        var user = await tenant.Branded("u");
        var audience = await admin.Post("/v1/admin/audiences", new { name = "Young parents", description = "First child", guidance = "GUIDE-parents: gentle tone" });
        await admin.Fails(409, "conflict", Post, "/v1/admin/audiences", new { name = "Young parents" });

        var options = (await admin.Post("/v1/admin/ai/generate", new { brief = "Weekend offer OVERLAP admin1", type = "Offer", audienceId = audience["id"], count = 2 }))["options"]!.AsArray();
        Assert.Equal(2, options.Count);
        var asked = app.Fakes.Asked.Where(a => a.Raw.Contains("admin1")).ToList();
        Assert.Equal(2, asked.Count); // overlapping boxes were sent back once for correction
        Assert.Equal("GUIDE-parents: gentle tone", asked[0].Context["audience"]!["guidance"]!.ToString());
        Assert.Null(asked[0].Context["business"]); // a library template knows no business

        var t = await admin.Post("/v1/admin/templates", new { name = "Weekend", type = "Offer", audienceId = audience["id"], design = options[0]!["design"] });
        var path = $"/v1/admin/templates/{t["id"]}";
        var head = t["design"]!["elements"]!.AsArray().Single(e => e!["role"]?.ToString() == "headline")!["id"]!.ToString();
        await admin.Ok(Patch, $"{path}/elements/{head}", new { text = "Half price", size = 120, color = "#FF0000", x = 100, role = "cta" });
        await admin.Ok(Patch, $"{path}/background", new { type = "gradient", color = "primary", color2 = "night" });
        var added = await admin.Post($"{path}/elements?at=0", new { type = "shape", shape = "ring", x = 10, y = 10, w = 100, h = 100 });
        var elements = added["design"]!["elements"]!.AsArray();
        Assert.Equal("ring", elements[0]!["shape"]!.ToString());
        var headline = elements.Single(e => e!["id"]!.ToString() == head)!;
        Assert.Equal(("Half price", 120, "#FF0000", "headline"), (headline["text"]!.ToString(), (int)headline["size"]!, headline["color"]!.ToString(), headline["role"]!.ToString()));
        await admin.Ok(Delete, $"{path}/elements/{elements[0]!["id"]}");
        await admin.Fails(409, "conflict", Post, $"{path}/elements", new { type = "text", role = "headline", text = "Second" });
        await admin.Fails(400, "invalid_request", Post, $"{path}/elements", new { type = "script" });
        await admin.Fails(400, "invalid_request", Patch, $"{path}/elements/{head}", new { size = "huge" });
        await admin.Fails(404, "not_found", Patch, $"{path}/elements/nope", new { size = 40 });
        await admin.Fails(409, "conflict", Patch, path, new { name = "Late", version = t["version"] });

        Assert.Equal(0, (int)(await user.Get("/v1/templates"))["total"]!);
        await admin.Ok(Patch, path, new { published = true });
        await admin.Fails(400, "invalid_request", Delete, $"{path}/elements/{head}");
        var seen = (await user.Get("/v1/templates"))["items"]![0]!;
        Assert.DoesNotContain("GUIDE-", (await user.Get("/v1/audiences")).ToJsonString() + seen.ToJsonString());
        var preview = await app.Send(Get, seen["previewUrl"]!.ToString());
        Assert.Equal("image/jpeg", preview.Raw.Content.Headers.ContentType!.MediaType);
        await admin.Fails(409, "conflict", Delete, $"/v1/admin/audiences/{audience["id"]}");

        var picture = await admin.Post("/v1/admin/ai/picture", new { design = t["design"], subject = "a family" });
        Assert.StartsWith("media:", picture["design"]!["background"]!["src"]!.ToString());
        Assert.Equal("Changed it.", (await admin.Post("/v1/admin/ai/refine", new { design = picture["design"], instruction = "bigger" }))["summary"]!.ToString());
        await admin.Fails(422, "ai_failed", Post, "/v1/admin/ai/generate", new { brief = "REFUSE" });
    }

    [Fact]
    public async Task User_makes_posts_in_all_three_ways()
    {
        var app = await App.Get();
        var tenant = await app.NewTenant();
        var admin = await tenant.Person("staff", "admin");
        var user = await tenant.Branded("u", "Unique Bakery 77");
        var one = await Library(admin, "One");
        var two = await Library(admin, "Two", new { background = new { type = "solid", color = "night" }, elements = new object[] { new { type = "text", role = "headline", text = "Two", x = 64, y = 64, w = 800, h = 260 }, new { type = "text", role = "cta", text = "Order", x = 64, y = 700, w = 300, h = 90, fill = "primary" }, new { type = "brand", x = 64, y = 900, w = 600, h = 110 } } });

        // 1. from a template
        var plain = await user.Post("/v1/designs/from-template", new { templateId = one["id"] });
        Assert.Equal("", plain["design"]!["elements"]!.AsArray().Single(e => e!["role"]?.ToString() == "detail")!["text"]!.ToString()); // the sample time is never published
        var personal = await user.Post("/v1/designs/from-template", new { templateId = one["id"], personalise = true, topic = "Sourdough", networks = new[] { "facebook" } });
        Assert.Contains("New headline", personal["design"]!.ToJsonString());
        Assert.Equal("date and time", personal["missing"]![0]!.ToString());

        // 2. new, with the brand's knowledge
        await user.Post("/v1/designs/generate", new { brief = "user2 new bread", count = 1 });
        var asked = app.Fakes.Asked.Single(a => a.Raw.Contains("user2 new bread"));
        Assert.Equal(("Unique Bakery 77", "We bake bread."), (asked.Context["business"]!["name"]!.ToString(), asked.Context["business"]!["description"]!.ToString()));
        Assert.False((bool)JsonNode.Parse(asked.Raw)!["store"]!);

        // 3. parts of several
        var picks = new Dictionary<string, object?> { ["background"] = two["id"], ["headline"] = one["id"], ["cta"] = two["id"] };
        var combined = (await user.Post("/v1/designs/combine", new { picks }))["design"]!;
        Assert.Equal(["cta", "headline"], combined["elements"]!.AsArray().Select(e => e!["role"]!.ToString()).Order());
        Assert.Equal("night", combined["background"]!["color"]!.ToString());
        // The stand-in AI drops the button and adds a logo and a time. Neither may survive.
        var arranged = (await user.Post("/v1/designs/combine", new { picks, arrange = true, topic = "t" }))["design"]!;
        Assert.Equal(["cta", "headline"], arranged["elements"]!.AsArray().Select(e => e!["role"]!.ToString()).Where(r => r != "decor").Order());
        await user.Fails(400, "invalid_request", Post, "/v1/designs/combine", new { picks = new { cta = one["id"] } });
        await user.Fails(400, "invalid_request", Post, "/v1/designs/combine", new { picks = new { rubbish = one["id"] } });

        Assert.Single((await user.Post("/v1/templates/suggest", new { brief = "bread" }))["picks"]!.AsArray()); // the made-up id is dropped
        Assert.Equal("A caption", (await user.Post("/v1/designs/copy", new { design = plain["design"], topic = "x" }))["caption"]!.ToString());
        var jpeg = await user.Send(Post, "/v1/designs/render", new { design = plain["design"], size = 400 });
        // Their own picture and a library picture both end up in what is drawn.
        async Task<SkiaSharp.SKColor> Corner(string? src)
        {
            var bytes = await (await user.Send(Post, "/v1/designs/render", new { design = TestPictures.Design(picture: src) })).Raw.Content.ReadAsByteArrayAsync();
            using var drawn = SkiaSharp.SKBitmap.Decode(bytes);
            return drawn.GetPixel(5, 5);
        }
        var none = await Corner(null);
        foreach (var src in new[] { (await user.Post("/v1/media", TestPictures.Png(80, 80)))["src"]!, (await admin.Post("/v1/admin/media", TestPictures.Png(80, 80)))["src"]! })
        {
            var color = await Corner(src.ToString());
            Assert.True(color.Green > 80 && color.Red < 40 && none.Red > 100, $"{color} {none}"); // teal picture, not the red brand colour
        }
        Assert.Equal((HttpStatusCode.OK, "image/jpeg"), (jpeg.Status, jpeg.Raw.Content.Headers.ContentType!.MediaType));
    }

    [Fact]
    public async Task Ai_limits_hold_even_when_requests_arrive_together()
    {
        var app = await App.Get();
        var tenant = await app.NewTenant(new { dailyTextPerUser = 3, dailyPicturesPerUser = 0 });
        var user = await tenant.Branded("u");
        var answers = await Task.WhenAll(Enumerable.Range(0, 8).Select(_ => user.Send(Post, "/v1/designs/generate", new { brief = "x", count = 1 })));
        Assert.Equal(3, answers.Count(a => a.Status == HttpStatusCode.OK));
        Assert.All(answers.Where(a => a.Status != HttpStatusCode.OK), a => Assert.Equal("ai_limit", a.Body!["error"]!["code"]!.ToString()));
        await user.Fails(429, "ai_limit", Post, "/v1/designs/picture", new { design = TestPictures.Design(), subject = "bread" });

        var small = await app.NewTenant(new { monthlyText = 1 });
        await (await small.Branded("a")).Post("/v1/designs/generate", new { brief = "x", count = 1 });
        await (await small.Branded("b")).Fails(429, "ai_limit", Post, "/v1/designs/generate", new { brief = "x", count = 1 });
        Assert.Equal(1, (int)(await app.Owner(Get, $"/clients/{small.Id}/usage"))[0]!["count"]!);

        var hasty = await (await app.NewTenant()).Branded("h");
        var burst = await Task.WhenAll(Enumerable.Range(0, 14).Select(_ => hasty.Send(Post, "/v1/designs/generate", new { brief = "x", count = 1 })));
        Assert.Equal(4, burst.Count(a => a.Body?["error"]?["code"]?.ToString() == "too_many_requests"));
    }

    [Fact]
    public async Task Broken_requests_get_clear_errors()
    {
        var app = await App.Get();
        var user = await (await app.NewTenant()).Branded("u");
        await user.Fails(400, "invalid_request", Post, "/v1/brand-kits", new { name = 5 });
        await user.Fails(400, "invalid_request", Post, "/v1/designs/render", new { });
        await user.Fails(400, "invalid_request", Post, "/v1/media", "not a picture"u8.ToArray());
        await user.Fails(404, "not_found", Get, "/v1/nothing");
        await user.Fails(400, "invalid_request", Get, "/v1/calendar?from=x&to=y");
        await user.Fails(400, "invalid_request", Post, "/v1/brand-kits", new { name = "x", primaryColor = "#AA3300\n" });
        // An address in a design is dropped, never fetched.
        var made = await user.Post("/v1/posts", new { caption = "x", design = TestPictures.Design(picture: app.Fakes.Url + "/logo.png") });
        Assert.Null(made["design"]!["background"]!["src"]);
    }
}
