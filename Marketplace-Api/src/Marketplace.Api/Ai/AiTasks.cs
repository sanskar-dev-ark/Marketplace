using System.Text.Json;
using System.Text.Json.Nodes;
using Marketplace.Api.Data;
using Marketplace.Api.Designs;
using Marketplace.Api.Security;
using Microsoft.EntityFrameworkCore;

namespace Marketplace.Api.Ai;

public sealed record DesignOption(string Name, string Description, string Type, Design Design, string? PicturePrompt);
public sealed record DesignOptions(List<DesignOption> Options);
public sealed record Refined(Design Design, string? PicturePrompt, string Summary);
public sealed record Combined(Design Design, string Summary);
public sealed record Pick(string Id, string Reason);
public sealed record Suggestions(List<Pick> Picks, string Tone);
public sealed record PostCopy(Dictionary<string, string?> Texts, string Caption, string ShortCaption, List<string> Hashtags, List<string> Missing);
public sealed record DesignBrief(string Brief, string Type, string Occasion, string Style, int Count, bool WantPicture);

/// <summary>One method per AI job: picks the context, asks, checks the answer.</summary>
public sealed class AiTasks(OpenAi ai, MarketplaceDb db, Caller caller)
{
    public static readonly string[] Tones = ["Professional", "Friendly", "Inspiring", "Urgent"];

    /* ---------- answer formats ---------- */

    static object Obj(Dictionary<string, object> p) => new { type = "object", additionalProperties = false, required = p.Keys.ToArray(), properties = p };
    static object List(object items, int min, int max) => new { type = "array", items, minItems = min, maxItems = max };
    static object OneOf(params string[] values) => new { type = "string", @enum = values };
    static object Int(int minimum, int maximum) => new { type = "integer", minimum, maximum };
    static object Num(double minimum, double maximum) => new { type = "number", minimum, maximum };
    static readonly object Str = new { type = "string" }, Bool = new { type = "boolean" }, OptionalStr = new { type = new[] { "string", "null" } };
    static readonly object Colour = new { type = "string", pattern = $"^({string.Join('|', DesignRules.ColorTokens)}|#[0-9A-Fa-f]{{6}})$" };
    static Dictionary<string, object> Box(string type, Dictionary<string, object> more)
    {
        var p = new Dictionary<string, object> { ["type"] = OneOf(type), ["id"] = Str, ["x"] = Int(-600, 1080), ["y"] = Int(-600, 1080), ["w"] = Int(4, 1620), ["h"] = Int(4, 1620) };
        foreach (var (k, v) in more) p[k] = v;
        return p;
    }
    static readonly object Align = OneOf("left", "center", "right");
    static object DesignFormat(int fewest) => Obj(new()
    {
        ["background"] = Obj(new() { ["type"] = OneOf("solid", "gradient", "picture"), ["color"] = Colour, ["color2"] = Colour, ["angle"] = Int(0, 360), ["scrim"] = Num(0, 0.95) }),
        ["elements"] = List(new
        {
            anyOf = new[]
            {
                Obj(Box("text", new() { ["role"] = OneOf(DesignRules.TextRoles), ["text"] = Str, ["color"] = Colour, ["fill"] = new { anyOf = new[] { Colour, new { type = "null" } } }, ["size"] = Int(24, 160),
                    ["weight"] = new { type = "integer", @enum = new[] { 400, 500, 700, 800 } }, ["align"] = Align, ["valign"] = OneOf("top", "middle", "bottom"), ["uppercase"] = Bool, ["radius"] = Int(0, 200) })),
                Obj(Box("shape", new() { ["shape"] = OneOf(DesignRules.Shapes), ["color"] = Colour, ["opacity"] = Num(0.04, 1), ["radius"] = Int(0, 540), ["shadow"] = Bool })),
                Obj(Box("picture", new() { ["radius"] = Int(0, 540) })),
                Obj(Box("brand", new() { ["align"] = Align, ["showLogo"] = Bool, ["showName"] = Bool }))
            }
        }, fewest, DesignRules.MaxElements)
    });
    static JsonNode Schema(Dictionary<string, object> p) => JsonSerializer.SerializeToNode(Obj(p))!;

    /* ---------- checks ---------- */

    static List<string> Problems(Design d, string label = "The design", bool needsHeadline = true, bool needsBrand = true)
    {
        var problems = new List<string>();
        var roles = d.Elements.Where(e => e.Type == "text").Select(e => e.Role).ToList();
        if (needsHeadline && !roles.Contains("headline")) problems.Add($"{label} has no headline.");
        if (roles.Distinct().Count() != roles.Count) problems.Add($"{label} uses a text role twice.");
        if (needsBrand && d.Elements.Count(e => e.Type == "brand") != 1) problems.Add($"{label} needs exactly one brand element.");
        var boxes = d.Elements.Where(e => e.Type != "shape").ToList();
        for (var i = 0; i < boxes.Count; i++)
        {
            var a = boxes[i];
            if (a.X < 0 || a.Y < 0 || a.X + a.W > 1080 || a.Y + a.H > 1080) problems.Add($"{label}: \"{a.Id}\" goes outside the canvas.");
            foreach (var b in boxes.Skip(i + 1))
                if (a.X < b.X + b.W && b.X < a.X + a.W && a.Y < b.Y + b.H && b.Y < a.Y + a.H) problems.Add($"{label}: \"{a.Id}\" overlaps \"{b.Id}\".");
            if (a.Type == "text" && a.Text?.Length > DesignRules.MaxChars.GetValueOrDefault(a.Role ?? "", 90)) problems.Add($"{label}: the {a.Role} is longer than {DesignRules.MaxChars[a.Role!]} characters.");
        }
        return problems;
    }

    static bool HasPicture(Design d) => d.Background.Type == "picture" || d.Elements.Any(e => e.Type == "picture");
    static void WithoutPicture(Design d)
    {
        d.Elements.RemoveAll(e => e.Type == "picture");
        if (d.Background.Type == "picture") d.Background.Type = "gradient";
    }
    static Design Tidy(Design d) => DesignRules.Repair(DesignRules.Normalize(d));
    static Design Blind(Design d)
    {
        var copy = d.Clone();
        copy.Background.Src = null;
        foreach (var el in copy.Elements) el.Src = null;
        return copy;
    }

    /* ---------- limits ---------- */

    /// <summary>Counts a call before it is made. Raises an error once the person's day, or the client app's day or month, is used up.
    /// The client app's row is held while counting, so requests that arrive together are counted one after the other.</summary>
    async Task Spend(string kind, CancellationToken cancel)
    {
        ai.RequireSetUp(); // nothing is counted for an AI that cannot answer
        ClientApp client = null!;
        await db.InTransaction(async () =>
        {
            client = await db.Clients.FromSql($"SELECT * FROM Clients WITH (UPDLOCK, ROWLOCK) WHERE Id = {caller.ClientId}").AsNoTracking().SingleAsync(cancel);
            var picture = kind == "picture";
            var today = DateOnly.FromDateTime(DateTime.UtcNow);
            var first = new DateOnly(today.Year, today.Month, 1);
            var used = db.AiUsage.Where(u => u.ClientId == client.Id && u.Kind == kind);
            var mine = used.Where(u => u.Day == today && u.UserId == caller.UserId);
            if (await used.Where(u => u.Day >= first).SumAsync(u => u.Count, cancel) >= (picture ? client.MonthlyPictures : client.MonthlyText)) throw new ApiException(429, "ai_limit", "This app has used all of its AI for this month.");
            if (await used.Where(u => u.Day == today).SumAsync(u => u.Count, cancel) >= (picture ? client.DailyPictures : client.DailyText)) throw new ApiException(429, "ai_limit", "This app has used all of its AI for today. Try again tomorrow.");
            if (await mine.SumAsync(u => u.Count, cancel) >= (picture ? client.DailyPicturesPerUser : client.DailyTextPerUser))
                throw new ApiException(429, "ai_limit", picture ? "You have used all of today's AI pictures. Try again tomorrow or upload one." : "You have reached today's AI limit. Try again tomorrow.");
            if (await mine.ExecuteUpdateAsync(s => s.SetProperty(u => u.Count, u => u.Count + 1), cancel) == 0)
                await db.Database.ExecuteSqlAsync($"INSERT INTO AiUsage (ClientId, Day, UserId, Kind, Count) VALUES ({client.Id}, {today}, {caller.UserId}, {kind}, 1)", cancel);
        }, cancel);
        ai.Use(client, await db.Users.AsNoTracking().SingleOrDefaultAsync(u => u.Id == caller.UserId, cancel));
    }

    /// <summary>The AI's second try costs money too. Without room for it, the first answer has to do.</summary>
    async Task<bool> SpendAgain(CancellationToken cancel)
    {
        try { await Spend("text", cancel); return true; } catch (ApiException) { return false; }
    }

    /* ---------- jobs ---------- */

    /// <param name="business">Null for a library template.</param>
    public async Task<List<DesignOption>> Create(DesignBrief brief, Business? business, AudienceInfo? audience, CancellationToken cancel)
    {
        await Spend("text", cancel);
        var answer = await ai.Ask<DesignOptions>("designs", Prompts.Create(business is null),
            new { brief.Brief, brief.Type, brief.Occasion, brief.Style, brief.Count, brief.WantPicture, audience, business },
            Schema(new() { ["options"] = List(Obj(new() { ["name"] = Str, ["description"] = Str, ["type"] = Str, ["design"] = DesignFormat(2), ["picturePrompt"] = OptionalStr }), brief.Count, brief.Count) }),
            r => r.Options.SelectMany((o, i) =>
            {
                var problems = Problems(o.Design, $"Design {i + 1}");
                if (HasPicture(o.Design) != brief.WantPicture) problems.Add($"Design {i + 1} must {(brief.WantPicture ? "" : "not ")}use a picture.");
                return problems;
            }).ToList(), "medium", SpendAgain, cancel);
        // What the AI still got wrong after its second chance is put right here, or left out.
        var good = answer.Options.Where(o => o.Design.Role("headline") is not null && o.Design.Elements.Any(e => e.Type == "brand")).ToList();
        if (good.Count == 0) throw new ApiException(502, "ai_failed", "The AI did not manage a usable design. Please try again.");
        if (!brief.WantPicture) foreach (var o in good) WithoutPicture(o.Design);
        return good.Select(o => o with { Name = Text.Cut(o.Name, 80), Description = Text.Cut(o.Description, 300), Type = brief.Type != "" ? brief.Type : Text.Cut(o.Type, 60), Design = Tidy(o.Design), PicturePrompt = brief.WantPicture ? o.PicturePrompt : null }).ToList();
    }

    public async Task<Refined> Refine(Design design, string instruction, string topic, Business? business, AudienceInfo? audience, CancellationToken cancel)
    {
        await Spend("text", cancel);
        var answer = await ai.Ask<Refined>("refined_design", Prompts.Refine(business is null), new { instruction, design = Blind(design), topic, audience, business },
            Schema(new() { ["design"] = DesignFormat(0), ["picturePrompt"] = OptionalStr, ["summary"] = Str }), r => Problems(r.Design, needsHeadline: design.Role("headline") is not null, needsBrand: design.Role("brand") is not null), "medium", SpendAgain, cancel);
        return answer with { Design = DesignRules.RestorePictures(Tidy(answer.Design), design) };
    }

    public async Task<Combined> Combine(Design merged, IEnumerable<object> parts, string topic, string instruction, Business business, AudienceInfo? audience, CancellationToken cancel)
    {
        await Spend("text", cancel);
        static HashSet<string> Roles(Design d) => d.Elements.Where(e => e.Type != "shape").Select(e => e.Type == "text" ? e.Role! : e.Type!).ToHashSet();
        var wanted = Roles(merged);
        var answer = await ai.Ask<Combined>("combined_design", Prompts.Combine, new { design = Blind(merged), parts, topic, instruction, audience, business },
            Schema(new() { ["design"] = DesignFormat(0), ["summary"] = Str }),
            r => [.. wanted.Except(Roles(r.Design)).Select(x => $"The {x} the user chose is missing."), .. Roles(r.Design).Except(wanted).Select(x => $"The user did not choose a {x}; remove it."),
                .. Problems(r.Design, needsHeadline: wanted.Contains("headline"), needsBrand: wanted.Contains("brand"))], "medium", SpendAgain, cancel);
        var next = DesignRules.Normalize(answer.Design);
        // A chosen background keeps its kind and colours; only its shading may be adjusted for the text.
        var scrim = next.Background.Scrim;
        next.Background = merged.Clone().Background;
        if (next.Background.Type == "picture") next.Background.Scrim = scrim;
        // The user chose these parts: they stay even if the AI lost one, and nothing else is added.
        next.Elements.RemoveAll(e => e.Type != "shape" && !wanted.Contains(e.Role!));
        next.Elements.AddRange(merged.Clone().Elements.Where(e => e.Type != "shape" && next.Role(e.Role!) is null));
        return answer with { Design = DesignRules.RestorePictures(DesignRules.Repair(next), merged) };
    }

    public async Task<Suggestions> Suggest(string brief, IReadOnlyCollection<Template> templates, Business? business, AudienceInfo? audience, CancellationToken cancel)
    {
        await Spend("text", cancel);
        var ids = templates.Select(t => t.Id.ToString()).ToHashSet();
        var answer = await ai.Ask<Suggestions>("template_suggestions", Prompts.Suggest, new
        {
            brief, business, audience, templates = templates.Select(t => { var d = Design.FromJson(t.DesignJson); return new { id = t.Id.ToString(), t.Name, t.Type, t.Description, audience = t.Audience?.Name, fields = d.Texts.Select(e => e.Role), picture = HasPicture(d) }; })
        }, Schema(new() { ["picks"] = List(Obj(new() { ["id"] = Str, ["reason"] = Str }), 0, 4), ["tone"] = OneOf(Tones) }),
            r => r.Picks.Where(p => !ids.Contains(p.Id)).Select(p => $"\"{p.Id}\" is not in the list of templates.").ToList(), "low", SpendAgain, cancel);
        return answer with { Picks = answer.Picks.Where(p => ids.Contains(p.Id)).DistinctBy(p => p.Id).ToList() };
    }

    public async Task<PostCopy> Copy(string topic, string tone, IReadOnlyCollection<string> networks, Design? design, string templateName, string templateType, Business business, AudienceInfo? audience, CancellationToken cancel)
    {
        await Spend("text", cancel);
        var max = networks.Select(Social.Networks.CaptionLimit).DefaultIfEmpty(Limits.Caption).Min();
        var budgets = design is null ? [] : DesignRules.TextBudgets(design);
        var fields = budgets.ToDictionary(b => b.Key, b => new { current = design!.Role(b.Key)!.Text, max = b.Value });
        var answer = await ai.Ask<PostCopy>("post_copy", Prompts.Copy, new { topic, tone, networks, captionMax = max, fields, template = new { name = templateName, type = templateType }, audience, business },
            Schema(new()
            {
                ["texts"] = Obj(DesignRules.TextRoles.ToDictionary(r => r, _ => OptionalStr)), ["caption"] = Str, ["shortCaption"] = Str, ["hashtags"] = List(Str, 0, 6), ["missing"] = List(Str, 0, 5)
            }),
            r => [.. fields.Keys.Where(k => r.Texts.GetValueOrDefault(k) is null).Select(k => $"The {k} is missing."),
                .. fields.Where(f => r.Texts.GetValueOrDefault(f.Key)?.Length > f.Value.max).Select(f => $"The {f.Key} is {r.Texts[f.Key]!.Length} characters; the limit is {f.Value.max}."),
                .. r.Caption.Length > max ? [$"The caption is {r.Caption.Length} characters; the limit is {max}."] : Array.Empty<string>(),
                .. r.ShortCaption.Length > 270 ? [$"shortCaption is {r.ShortCaption.Length} characters; the limit is 270."] : Array.Empty<string>()], "low", SpendAgain, cancel);
        return answer with
        {
            Texts = fields.Keys.ToDictionary(k => k, k => answer.Texts.GetValueOrDefault(k) is { } t ? Text.Short(t, fields[k].max) : null),
            Caption = Text.Short(answer.Caption, max), ShortCaption = Text.Short(answer.ShortCaption, 270)
        };
    }

    public async Task<byte[]> Picture(string subject, string topic, Design design, Business? business, AudienceInfo? audience, BrandKit? kit, CancellationToken cancel)
    {
        await Spend("picture", cancel);
        var ratio = DesignRules.HasPictureBox(design) ? design.Role("picture")!.W!.Value / design.Role("picture")!.H!.Value : 1;
        // A library template is used by many brands, so its picture must not lean on one brand's colours.
        var prompt = Prompts.Photo(subject, topic, design, business, audience, kit is null ? [] : [kit.PrimaryColor, kit.SecondaryColor]);
        return await ai.Picture(prompt, ratio > 1.25 ? "1536x1024" : ratio < 0.8 ? "1024x1536" : "1024x1024", cancel);
    }
}
