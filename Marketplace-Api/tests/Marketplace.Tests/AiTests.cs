using System.Text.Json.Nodes;
using Marketplace.Api;
using static System.Net.Http.HttpMethod;

namespace Marketplace.Tests;

/// <summary>What the AI is told, and what happens when it does not listen.</summary>
public class AiTests
{
    static JsonNode[] Asked(App app, string marker) => app.Fakes.Asked.Where(a => a.Raw.Contains(marker)).Select(a => JsonNode.Parse(a.Raw)!).ToArray();

    /// <summary>Without the second tries.</summary>
    static JsonNode[] First(App app, string marker) => Asked(app, marker).Where(a => a["input"]!.AsArray().Count == 1).ToArray();

    [Fact]
    public async Task Every_field_sent_and_every_field_wanted_is_explained()
    {
        var app = await App.Get();
        var tenant = await app.NewTenant();
        var admin = await tenant.Person("staff", "admin");
        var user = await tenant.Branded("u");
        var audienceId = (int)(await admin.Post("/v1/admin/audiences", new { name = "Families", description = "Parents", guidance = "Gentle" }))["id"]!;
        var design = TestPictures.Design();
        var t = (await admin.Post("/v1/admin/templates", new { name = "T", type = "Offer", published = true, audienceId, design }))["id"]!;
        const string mark = "EXPLAINED";
        var brief = new { brief = mark, type = "Offer", occasion = "Diwali", style = "calm", count = 1, audienceId };
        await admin.Post("/v1/admin/ai/generate", brief);
        await user.Post("/v1/designs/generate", brief);
        await admin.Post("/v1/admin/ai/refine", new { design, instruction = mark, audienceId });
        await user.Post("/v1/designs/refine", new { design, instruction = mark, topic = "t", audienceId });
        await user.Post("/v1/designs/combine", new { picks = new { background = t, headline = t }, arrange = true, topic = mark, instruction = "i", audienceId });
        await user.Post("/v1/templates/suggest", new { brief = mark, audienceId });
        await user.Post("/v1/designs/copy", new { design, templateId = t, topic = mark, networks = new[] { "facebook" }, audienceId });

        var asked = First(app, mark);
        Assert.Equal(7, asked.Length);
        foreach (var a in asked)
        {
            var (told, format) = (a["instructions"]!.ToString(), a["text"]!["format"]!);
            var sent = JsonNode.Parse(a["input"]![0]!["content"]!.ToString())!.AsObject().Select(p => p.Key);
            var wanted = format["schema"]!["properties"]!.AsObject().SelectMany(p => p.Value!["items"]?["properties"]?.AsObject().Select(q => q.Key).Append(p.Key) ?? [p.Key]).Except(["id"]);
            foreach (var field in sent.Concat(wanted)) Assert.True(told.Contains($"\"{field}\"") || told.Contains(field + " ") && field is "design" or "picturePrompt", $"{format["name"]}: \"{field}\" is not explained.");
            Assert.Contains("never quote", told); // the admins' guidance stays private
            Assert.Matches("^[0-9a-f]{64}$", a["safety_identifier"]!.ToString());
            Assert.True((bool)format["strict"]!);
        }
        Assert.Equal(2, asked.Select(a => a["safety_identifier"]!.ToString()).Distinct().Count()); // the admin and the user
    }

    [Fact]
    public async Task Mistakes_the_ai_repeats_never_reach_the_user()
    {
        var app = await App.Get();
        var tenant = await app.NewTenant();
        var user = await tenant.Branded("u");
        var copy = await user.Post("/v1/designs/copy", new { design = TestPictures.Design(), topic = "TOOLONG", networks = new[] { "x" } });
        Assert.InRange(copy["caption"]!.ToString().Length, 200, 280);
        Assert.InRange(copy["shortCaption"]!.ToString().Length, 200, 270);
        Assert.EndsWith("word", copy["caption"]!.ToString());
        Assert.Equal(2, Asked(app, "TOOLONG").Length); // it was asked to correct this once

        var made = (await user.Post("/v1/designs/generate", new { brief = "WRONGPICTURE", count = 1 }))["options"]![0]!;
        Assert.Equal("gradient", made["design"]!["background"]!["type"]!.ToString());
        await user.Fails(502, "ai_failed", Post, "/v1/designs/generate", new { brief = "NOHEADLINE", count = 1 });

        // Changing a design that never had a logo slot does not add one.
        var bare = new { background = new { type = "solid", color = "white" }, elements = new object[] { new { type = "text", role = "headline", text = "Hi", x = 64, y = 64, w = 800, h = 260 } } };
        await user.Post("/v1/designs/refine", new { design = bare, instruction = "NOBRAND" });
        Assert.Single(Asked(app, "NOBRAND"));
    }

    [Fact]
    public async Task Suggestions_include_templates_for_everyone()
    {
        var app = await App.Get();
        var tenant = await app.NewTenant();
        var admin = await tenant.Person("staff", "admin");
        var user = await tenant.Branded("u", "Unique Garage 5");
        var audienceId = (int)(await admin.Post("/v1/admin/audiences", new { name = "Drivers" }))["id"]!;
        await admin.Post("/v1/admin/templates", new { name = "Everyone", published = true, design = TestPictures.Design() });
        Assert.Single((await user.Post("/v1/templates/suggest", new { brief = "FOREVERYONE", audienceId }))["picks"]!.AsArray());
        Assert.Contains("Unique Garage 5", First(app, "FOREVERYONE").Single()["input"]![0]!["content"]!.ToString());
    }

    [Theory]
    [InlineData("one two three", 9, "one two")]
    [InlineData("abcdefgh", 4, "abcd")]
    [InlineData("abc\U0001F382d", 4, "abc")]
    [InlineData("short", 9, "short")]
    public void Texts_are_cut_between_words(string text, int max, string expected) => Assert.Equal(expected, Text.Short(text, max));
}
