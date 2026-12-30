using System.Net;
using Marketplace.Api.Security;
using static System.Net.Http.HttpMethod;

namespace Marketplace.Tests;

/// <summary>What stands between a stolen key and the bill.</summary>
public class CostTests
{
    static Task<int> Used(App app, Tenant t) => app.Value<int>($"SELECT ISNULL(SUM(Count), 0) AS Value FROM AiUsage WHERE ClientId = {int.Parse(t.Id)}");
    static object Brief(string brief = "x") => new { brief, count = 1 };

    [Fact]
    public async Task A_stolen_key_is_useless_from_another_address()
    {
        var app = await App.Get();
        var tenant = await app.NewTenant();
        async Task<HttpStatusCode> Token(string ip, string? forwarded = null) => (await app.Send(Post, "/v1/tokens", new { userId = "u" },
            [("X-Api-Key", tenant.Key), ("X-Test-Ip", ip), .. forwarded is null ? Array.Empty<(string, string)>() : [("X-Forwarded-For", forwarded)]])).Status;

        Assert.Equal(HttpStatusCode.OK, await Token("127.0.0.1"));
        Assert.Equal(HttpStatusCode.OK, await Token("::ffff:127.0.0.1"));
        for (var i = 0; i < 3; i++) Assert.Equal(HttpStatusCode.Forbidden, await Token("198.51.100.9"));
        Assert.Equal(HttpStatusCode.Forbidden, await Token("198.51.100.9", "127.0.0.1")); // claiming to be the server does not help
        foreach (var (method, path) in new[] { (Put, "/v1/users/u"), (Delete, "/v1/users/u") })
            Assert.Equal(HttpStatusCode.Forbidden, (await app.Send(method, path, new { }, ("X-Api-Key", tenant.Key), ("X-Test-Ip", "198.51.100.9"))).Status);
        Assert.Equal(1, await app.Value<int>($"SELECT COUNT(*) AS Value FROM Audit WHERE ClientId = {int.Parse(tenant.Id)} AND Action = 'key.wrong_address' AND Ip = '198.51.100.9'")); // noted once

        await app.Owner(Patch, $"/keys/{tenant.KeyId}", new { allowedIps = new[] { "198.51.100.0/24", "2001:db8::/32" } });
        Assert.Equal(HttpStatusCode.OK, await Token("198.51.100.9"));
        Assert.Equal(HttpStatusCode.OK, await Token("2001:db8::7"));
        Assert.Equal(HttpStatusCode.Forbidden, await Token("127.0.0.1"));

        foreach (var bad in new object[] { new { name = "k" }, new { name = "k", allowedIps = Array.Empty<string>() }, new { name = "k", allowedIps = new[] { "example.com" } }, new { name = "k", allowedIps = new[] { "1" } }, new { name = "k", allowedIps = new[] { "10.0.0.0/99" } }, new { name = "k", allowedIps = new[] { "1.2.3.4 *" } } })
            Assert.Equal(HttpStatusCode.BadRequest, (await app.Send(Post, $"/v1/owner/clients/{tenant.Id}/keys", bad, ("X-Owner-Key", App.OwnerKey))).Status);
        Assert.Equal(HttpStatusCode.BadRequest, (await app.Send(Patch, $"/v1/owner/keys/{tenant.KeyId}", new { }, ("X-Owner-Key", App.OwnerKey))).Status);
        Assert.False(Access.From("", IPAddress.Loopback));
        Assert.False(Access.From("127.0.0.1", null));
        Assert.True(Access.From("*", null));
    }

    [Theory]
    [InlineData("monthlyText", "month")]
    [InlineData("dailyText", "today")]
    public async Task Many_people_at_once_cannot_pass_the_apps_limit(string limit, string says)
    {
        var app = await App.Get();
        var tenant = await app.NewTenant(new Dictionary<string, int> { [limit] = 5 });
        var people = await Task.WhenAll(Enumerable.Range(0, 5).Select(n => tenant.Branded("p" + n)));
        var answers = await Task.WhenAll(people.SelectMany(p => Enumerable.Range(0, 4).Select(_ => p.Send(Post, "/v1/designs/generate", Brief()))));
        Assert.Equal(5, answers.Count(a => a.Status == HttpStatusCode.OK));
        Assert.Equal(5, await Used(app, tenant));
        var refused = answers.First(a => a.Status != HttpStatusCode.OK).Body!["error"]!;
        Assert.Equal("ai_limit", refused["code"]!.ToString());
        Assert.Contains(says, refused["message"]!.ToString());
    }

    [Fact]
    public async Task The_ais_second_try_is_counted_and_limited_too()
    {
        var app = await App.Get();
        var roomy = await app.NewTenant();
        await (await roomy.Branded("u")).Post("/v1/designs/generate", Brief("OVERLAP cost-roomy"));
        Assert.Equal((2, 2), (await Used(app, roomy), app.Fakes.Asked.Count(a => a.Raw.Contains("cost-roomy"))));
        var tight = await app.NewTenant(new { dailyText = 1 });
        await (await tight.Branded("u")).Post("/v1/designs/generate", Brief("OVERLAP cost-tight")); // still gets an answer
        Assert.Equal((1, 1), (await Used(app, tight), app.Fakes.Asked.Count(a => a.Raw.Contains("cost-tight"))));
    }

    [Fact]
    public async Task The_owner_chooses_models_per_app_and_per_person()
    {
        var app = await App.Get();
        var tenant = await app.NewTenant(new { textModel = "gpt-6-luna" });
        var other = await app.NewTenant();
        async Task<string> Used(Person person, string mark)
        {
            await person.Ok(Post, "/v1/designs/generate", Brief(mark));
            return System.Text.Json.Nodes.JsonNode.Parse(app.Fakes.Asked.Last(a => a.Raw.Contains(mark)).Raw)!["model"]!.ToString();
        }
        var (anna, ben, eve) = (await tenant.Branded("anna"), await tenant.Branded("ben"), await other.Branded("anna"));
        await app.Owner(Put, $"/clients/{tenant.Id}/users/anna/models", new { textModel = "gpt-6.2-astra" });
        Assert.Equal("gpt-6.2-astra", await Used(anna, "model-anna"));
        Assert.Equal("gpt-6-luna", await Used(ben, "model-ben"));
        Assert.Equal("gpt-6.2-sol", await Used(eve, "model-eve")); // the same id in another app is someone else

        // It holds for an admin's library work as well, and before they first sign in.
        await app.Owner(Put, $"/clients/{tenant.Id}/users/boss/models", new { textModel = "gpt-6.1-terra" });
        await (await tenant.Person("boss", "admin")).Ok(Post, "/v1/admin/ai/generate", Brief("model-boss"));
        Assert.Contains("gpt-6.1-terra", app.Fakes.Asked.Last(a => a.Raw.Contains("model-boss")).Raw);
        Assert.Equal(2, (await app.Owner(Get, $"/clients/{tenant.Id}/models"))["people"]!.AsArray().Count);

        await app.Owner(Put, $"/clients/{tenant.Id}/users/anna/models", new { textModel = "" });
        await app.Owner(Patch, $"/clients/{tenant.Id}", new { textModel = "" });
        Assert.Equal("gpt-6.2-sol", await Used(anna, "model-back"));

        // Only the owner, and only models that are offered.
        Assert.Equal(HttpStatusCode.BadRequest, (await app.Send(Patch, $"/v1/owner/clients/{tenant.Id}", new { textModel = "gpt-unknown" }, ("X-Owner-Key", App.OwnerKey))).Status);
        Assert.Equal(HttpStatusCode.BadRequest, (await app.Send(Put, $"/v1/owner/clients/{tenant.Id}/users/anna/models", new { imageModel = "gpt-6-luna" }, ("X-Owner-Key", App.OwnerKey))).Status);
        Assert.Equal(HttpStatusCode.Unauthorized, (await tenant.Server(Put, $"/v1/owner/clients/{tenant.Id}/users/anna/models", new { textModel = "gpt-6.2-astra" })).Status);
        Assert.Equal(HttpStatusCode.Unauthorized, (await (await tenant.Person("boss", "admin")).Send(Put, $"/v1/owner/clients/{tenant.Id}/users/anna/models", new { textModel = "gpt-6.2-astra" })).Status);
        // A model that is no longer offered falls back instead of failing.
        Assert.Equal("b", Marketplace.Api.OpenAiSettings.Pick(["b", "c"], "", "gone"));
    }

    [Fact]
    public async Task New_apps_start_with_modest_limits()
    {
        var app = await App.Get();
        var client = await app.Owner(Post, "/clients", new { name = "Fresh" });
        Assert.Equal((300, 50, 2000, 300), ((int)client["dailyText"]!, (int)client["dailyPictures"]!, (int)client["monthlyText"]!, (int)client["monthlyPictures"]!));
        var changed = await app.Owner(Patch, $"/clients/{client["id"]}", new { monthlyText = 9000, dailyText = 900 });
        Assert.Equal((900, 9000, 300), ((int)changed["dailyText"]!, (int)changed["monthlyText"]!, (int)changed["monthlyPictures"]!));
    }
}
