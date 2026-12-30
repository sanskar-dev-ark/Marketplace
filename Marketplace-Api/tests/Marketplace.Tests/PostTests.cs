using System.Net;
using Marketplace.Api;
using Marketplace.Api.Posts;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Logging.Abstractions;
using static System.Net.Http.HttpMethod;

namespace Marketplace.Tests;

public class PostTests
{
    static string Unique(string name) => name + Guid.NewGuid().ToString("N")[..8];

    [Fact]
    public async Task Publishes_to_every_network()
    {
        var app = await App.Get();
        var user = await (await app.NewTenant()).Branded("u");
        var code = Unique("all");
        foreach (var network in new[] { "facebook", "instagram", "linkedin", "google_business" }) Assert.True((bool)(await user.Connect(network, code))["connected"]!);
        await user.Fails(400, "invalid_request", Post, "/v1/connections/x/start", new { returnUrl = "https://app.example.com/" });

        // Instagram and Google fetch the picture themselves.
        var post = await user.Post("/v1/posts", new { action = "now", caption = "Hi {all} #bread", networks = new[] { "facebook", "instagram", "linkedin", "google_business", "x", "youtube" }, design = TestPictures.Design() });
        var done = await user.Finished(post["id"]!.ToString());
        Assert.True(done["status"]!.ToString() == "published", done["results"]!.ToJsonString());
        var results = done["results"]!.AsArray().ToDictionary(r => r!["network"]!.ToString(), r => r!);
        Assert.Equal(["published", "published", "published", "published", "byHand", "byHand"], new[] { "facebook", "instagram", "linkedin", "google_business", "x", "youtube" }.Select(n => results[n]["status"]!.ToString()));
        Assert.StartsWith("https://x.com/intent/tweet?text=Hi%20%7Ball%7D", results["x"]["url"]!.ToString());
        Assert.Contains(app.Fakes.Sent, s => s.Network == "linkedin" && s.Account.EndsWith(code) && s.Text == @"Hi \{all\} #bread");
        var picture = app.Fakes.Sent.Single(s => s.Network == "instagram-picture" && s.Account == code).Text;
        Assert.Equal("image/jpeg", (await app.Send(Get, picture)).Raw.Content.Headers.ContentType!.MediaType);

        var month = await user.Get($"/v1/calendar?from={DateTime.UtcNow.AddDays(-10):yyyy-MM-dd}&to={DateTime.UtcNow.AddDays(10):yyyy-MM-dd}");
        Assert.Single(month["posts"]!.AsArray());
        Assert.Equal("Posted by hand", Assert.Single(month["fromNetworks"]!.AsArray())!["text"]!.ToString()); // ours is not listed twice
        Assert.Equal(4.6, (double)(await user.Get("/v1/connections/google_business/activity"))["rating"]!);
        await user.Fails(409, "conflict", Put, $"/v1/posts/{post["id"]}", new { caption = "changed" });

        Assert.Equal(0, await app.Value<int>($"SELECT COUNT(*) AS Value FROM Connections WHERE PlacesEncrypted LIKE '%SECRET%'"));
        await user.Ok(Delete, "/v1/connections/facebook");
        Assert.False((bool)(await user.Get("/v1/connections")).AsArray().Single(c => c!["network"]!.ToString() == "facebook")!["connected"]!);
    }

    [Fact]
    public async Task A_sign_in_only_connects_the_person_who_started_it()
    {
        var app = await App.Get();
        var tenant = await app.NewTenant();
        var attacker = await tenant.Person("attacker");
        var victim = await tenant.Person("victim");

        // The attacker sends the victim their own link. The victim signs in and lands in the client app, signed in as themself.
        var (state, back) = await attacker.SignIn("facebook", "victims-page");
        Assert.Equal("app.example.com", back.Host);
        Assert.Contains("tab=1&network=facebook", back.Query);
        await victim.Fails(400, "sign_in_expired", Post, "/v1/connections/facebook/finish", new { state, code = "victims-page" });
        Assert.DoesNotContain((await attacker.Get("/v1/connections")).AsArray(), c => (bool)c!["connected"]!);

        await victim.Fails(400, "invalid_request", Post, "/v1/connections/facebook/start", new { returnUrl = "https://evil.example.com/" });
        await victim.Fails(400, "invalid_request", Post, "/v1/connections/facebook/start", new { returnUrl = "https://app.example.com@evil.example.com/" });
        Assert.Equal(HttpStatusCode.BadRequest, (await app.Send(Get, "/oauth/facebook/callback?state=made.up&code=x")).Status);

        var (own, _) = await victim.SignIn("facebook", "two" + Unique("x"));
        var body = new { state = own, code = "two-pages" };
        var both = await Task.WhenAll(victim.Send(Post, "/v1/connections/facebook/finish", body), victim.Send(Post, "/v1/connections/facebook/finish", body));
        Assert.Single(both, r => r.Status == HttpStatusCode.OK); // a link works once
        Assert.True((bool)both.Single(r => r.Status == HttpStatusCode.OK).Body!["needsChoice"]!);
        await victim.Fails(400, "invalid_request", Post, "/v1/connections/facebook/select", new { id = "someone-elses-page" });
        await victim.Ok(Post, "/v1/connections/facebook/select", new { id = "two-pages-2" });
        Assert.Equal("Page 2", (await victim.Get("/v1/connections"))[0]!["accountName"]!.ToString());
    }

    [Fact]
    public async Task Failures_are_told_plainly_and_nothing_is_posted_twice()
    {
        var app = await App.Get();
        var user = await (await app.NewTenant()).Branded("u");
        var code = Unique("fb");
        await user.Connect("facebook", code);
        var page = code + "-1";
        int Count() => app.Fakes.Sent.Count(s => s.Account == page);
        async Task<System.Text.Json.Nodes.JsonNode> Now() => await user.Finished((await user.Post("/v1/posts", new { action = "now", caption = "hello", networks = new[] { "facebook" } }))["id"]!.ToString());

        app.Fakes.Mood[page] = "fail";
        var failed = await Now();
        Assert.Equal(("failed", "Page is restricted"), (failed["status"]!.ToString(), failed["results"]![0]!["message"]!.ToString()));
        app.Fakes.Mood.TryRemove(page, out _);
        await user.Post($"/v1/posts/{failed["id"]}/retry");
        Assert.Equal("published", (await user.Finished(failed["id"]!.ToString()))["status"]!.ToString());
        Assert.Equal(1, Count());

        app.Fakes.Mood[page] = "hang-up";
        var unclear = await Now();
        Assert.Contains("may have gone out", unclear["results"]![0]!["message"]!.ToString());
        Assert.Equal(2, Count()); // sent once, not tried again

        app.Fakes.Mood[page] = "expired";
        Assert.Contains("Reconnect", (await Now())["results"]![0]!["message"]!.ToString());
        await user.Fails(409, "not_connected", Post, "/v1/posts", new { action = "now", caption = "x", networks = new[] { "facebook" } });
        app.Fakes.Mood.TryRemove(page, out _);
        await user.Connect("facebook", code);
        Assert.Equal("published", (await Now())["status"]!.ToString());
        Assert.Equal(3, Count());
    }

    [Fact]
    public async Task Scheduled_posts_go_out_once_however_many_servers_run()
    {
        var app = await App.Get();
        var user = await (await app.NewTenant()).Branded("u");
        var code = Unique("sched");
        await user.Connect("facebook", code);
        async Task<string> Schedule(string caption) => (await user.Post("/v1/posts", new { action = "schedule", scheduledAt = DateTime.UtcNow.AddDays(1), caption, networks = new[] { "facebook" }, design = TestPictures.Design() }))["id"]!.ToString();
        var due = await Schedule("due");
        var later = await Schedule("later");
        var stopped = await Schedule("stopped");
        await user.Ok(Put, $"/v1/posts/{later}", new { action = "schedule", scheduledAt = DateTime.UtcNow.AddDays(2), caption = "later, edited", networks = new[] { "facebook" }, design = TestPictures.Design() });

        // "stopped": a server died in the middle of sending this one.
        await app.Sql($"UPDATE Posts SET Status = 'Publishing', ClaimedAt = DATEADD(hour, -1, SYSUTCDATETIME()) WHERE Id = {stopped}; INSERT INTO PostResults (PostId, Network, Status, ExternalId, Url, Message, At) VALUES ({stopped}, 'facebook', 'Pending', '', '', '', SYSUTCDATETIME())");
        await app.Sql($"UPDATE Posts SET ScheduledAt = DATEADD(minute, -1, SYSUTCDATETIME()) WHERE Id = {due}");
        var services = app.Factory.Services;
        await Task.WhenAll(Enumerable.Range(0, 6).Select(_ => new Publisher(services.GetRequiredService<IServiceScopeFactory>(), services.GetRequiredService<Settings>(), NullLogger<Publisher>.Instance).RunDue()));

        Assert.Equal("published", (await user.Finished(due))["status"]!.ToString());
        var interrupted = await user.Finished(stopped);
        Assert.Contains("interrupted", interrupted["results"]![0]!["message"]!.ToString());
        Assert.Equal("scheduled", (await user.Get($"/v1/posts/{later}"))["status"]!.ToString());
        Assert.EndsWith("|due", Assert.Single(app.Fakes.Sent, s => s.Account == code + "-1").Text);

        await user.Ok(Delete, $"/v1/posts/{later}");
        await user.Fails(404, "not_found", Get, $"/v1/posts/{later}");
    }

    [Fact]
    public async Task Posts_that_cannot_work_are_refused_early()
    {
        var app = await App.Get();
        var user = await (await app.NewTenant()).Branded("u");
        await user.Connect("instagram", Unique("ig"));
        async Task Refused(int status, string code, object body) => await user.Fails(status, code, Post, "/v1/posts", body);
        await Refused(409, "not_connected", new { action = "now", caption = "x", networks = new[] { "facebook" } });
        await Refused(400, "invalid_request", new { action = "now", caption = "x", networks = new[] { "instagram" } }); // no picture
        await Refused(400, "invalid_request", new { action = "now", caption = "x", networks = new[] { "myspace" } });
        await Refused(400, "invalid_request", new { action = "now", caption = "x" });
        await Refused(400, "invalid_request", new { action = "schedule", caption = "x", networks = new[] { "x" } });
        await Refused(400, "invalid_request", new { action = "schedule", caption = "x", networks = new[] { "x" }, scheduledAt = "2020-01-01T00:00:00Z" });
        await Refused(400, "caption_too_long", new { action = "now", caption = new string('a', 281), networks = new[] { "x" } });
        await user.Post("/v1/posts", new { caption = new string('a', 281), networks = new[] { "x" } }); // a draft may still be unfinished
        foreach (var word in new[] { "draft", "Draft" }) Assert.All((await user.Get($"/v1/posts?status={word}"))["items"]!.AsArray(), p => Assert.Equal("draft", p!["status"]!.ToString()));
        Assert.NotEqual(0, (int)(await user.Get("/v1/posts?status=draft"))["total"]!);
        await user.Fails(400, "invalid_request", Get, "/v1/posts?status=1");
    }
}
