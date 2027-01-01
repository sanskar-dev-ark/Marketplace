using Marketplace.Api.Ai;
using Marketplace.Api.Data;
using Marketplace.Api.Designs;
using Marketplace.Api.Security;
using Marketplace.Api.Social;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace Marketplace.Api.Endpoints;

/// <param name="LogoMediaId">Leave out to keep; send 0 to remove. The same goes for AudienceId.</param>
public sealed record KitInput(string? Name, string? Tagline, string? Description, string? PrimaryColor, string? SecondaryColor, int? LogoMediaId, int? AudienceId, bool? IsDefault);
public sealed record SuggestInput(string? Brief, int? AudienceId);
public sealed record FromTemplateInput(int TemplateId, int? BrandKitId, bool Personalise, string? Topic, string? Tone, string[]? Networks);
public sealed record GenerateInput(string? Brief, string? Type, string? Occasion, string? Style, int? Count, bool WantPicture, int? AudienceId, int? BrandKitId);
/// <param name="Picks">Part (background, decor, picture, badge, headline, subline, detail, cta, brand) to the template it is taken from.</param>
public sealed record CombineInput(Dictionary<string, int>? Picks, bool Arrange, string? Topic, string? Instruction, int? AudienceId, int? BrandKitId);
public sealed record CopyInput(Design? Design, int? TemplateId, string? Topic, string? Tone, string[]? Networks, int? AudienceId, int? BrandKitId);

/// <summary>For end users: brand kits, the template library and making designs.</summary>
public static class UserEndpoints
{
    public static void Map(IEndpointRouteBuilder app)
    {
        var user = app.MapGroup("/v1").RequireAuthorization(Access.User).RequireRateLimiting("person");

        /* ---------- profile and brand kits ---------- */

        var brand = user.MapGroup("").WithTags("Brand");
        brand.MapGet("/profile", async (Workspace work, MarketplaceDb db, SafeHttp safe, Vault vault) =>
        {
            var me = await work.User();
            if (me.ProfileUpdatedAt is null && await db.Clients.AnyAsync(c => c.Id == me.ClientId && c.ProfileUrl != ""))
            {
                await ClientEndpoints.Fetch(me, db, work, safe, vault);
                await db.SaveChangesAsync();
            }
            return ClientEndpoints.ProfileView(me, work);
        }).WithSummary("The business details the client app gave us.");
        brand.MapPost("/profile/refresh", async (Workspace work, MarketplaceDb db, SafeHttp safe, Vault vault) =>
        {
            var me = await work.User();
            await ClientEndpoints.Fetch(me, db, work, safe, vault);
            await db.SaveChangesAsync();
            return ClientEndpoints.ProfileView(me, work);
        }).WithSummary("Fetch the details again from the client app.");

        brand.MapGet("/brand-kits", async (Workspace work) => (await work.Kits.AsNoTracking().OrderByDescending(b => b.IsDefault).ThenBy(b => b.Name).ToListAsync()).Select(work.View));
        brand.MapGet("/brand-kits/{id:int}", async (int id, Workspace work) => work.View(await work.Kit(id)));
        brand.MapPost("/brand-kits", async (KitInput input, MarketplaceDb db, Workspace work, Caller caller) => await SaveKit(new BrandKit { UserId = caller.UserId }, input with { Name = input.Name ?? "" }, db, work));
        brand.MapPost("/brand-kits/from-profile", async (MarketplaceDb db, Workspace work, SafeHttp safe, Vault vault, Caller caller) =>
        {
            var me = await work.User();
            if (me.ProfileUpdatedAt is null) await ClientEndpoints.Fetch(me, db, work, safe, vault);
            if (me.Name == "") throw new ApiException(409, "profile_incomplete", "The app has not given us this business's name. Create the brand kit by hand.");
            await db.SaveChangesAsync();
            return await SaveKit(new BrandKit { UserId = caller.UserId, LogoMediaId = me.LogoMediaId }, new(me.Name, me.Tagline, me.Description, me.PrimaryColor, me.SecondaryColor, null, null, null), db, work);
        }).WithSummary("Create a brand kit from the details the client app gave us.");
        brand.MapPatch("/brand-kits/{id:int}", async (int id, KitInput input, MarketplaceDb db, Workspace work) => await SaveKit(await work.Kit(id), input, db, work));
        brand.MapDelete("/brand-kits/{id:int}", async (int id, MarketplaceDb db, Workspace work) =>
        {
            var kit = await work.Kit(id);
            db.Remove(kit);
            await db.SaveChangesAsync();
            if (kit.IsDefault && await work.Kits.OrderByDescending(b => b.UpdatedAt).FirstOrDefaultAsync() is { } next) { next.IsDefault = true; await db.SaveChangesAsync(); }
            return Results.NoContent();
        });

        brand.MapPost("/media", AdminEndpoints.Upload).WithMetadata(new RequestSizeLimitAttribute(PictureCheck.MaxUpload + 1024)).WithSummary("Upload a PNG, JPEG or WebP as the request body. Add ?logo=true for a logo, which keeps its transparency.");
        brand.MapGet("/media", async (int? page, int? pageSize, Workspace work) =>
        {
            var (skip, take) = Workspace.Page(page, pageSize);
            var mine = work.Own.AsNoTracking();
            return new { total = await mine.CountAsync(), items = (await mine.OrderByDescending(m => m.Id).Skip(skip).Take(take).ToListAsync()).Select(work.View) };
        });
        brand.MapDelete("/media/{id:int}", async (int id, MarketplaceDb db, Caller caller) =>
        {
            var media = await db.Media.SingleOrDefaultAsync(m => m.Id == id && m.UserId == caller.UserId) ?? throw ApiException.NotFound("That picture");
            var text = $"\"media:{id}\"";
            if (await db.Posts.AnyAsync(p => p.UserId == caller.UserId && (p.ImageMediaId == id || p.VideoMediaId == id || p.DesignJson!.Contains(text))) || await db.BrandKits.AnyAsync(b => b.LogoMediaId == id) || await db.Users.AnyAsync(u => u.LogoMediaId == id))
                throw ApiException.Conflict("This picture is still used by a post or a brand kit.");
            db.Remove(media);
            await db.SaveChangesAsync();
            return Results.NoContent();
        });

        /* ---------- library ---------- */

        var library = user.MapGroup("").WithTags("Templates");
        library.MapGet("/audiences", async (MarketplaceDb db) => await db.Audiences.AsNoTracking().OrderBy(a => a.Name).Select(a => new { a.Id, a.Name, a.Description }).ToListAsync());
        library.MapGet("/templates", async (string? type, int? audienceId, int? brandKitId, int? page, int? pageSize, Workspace work) =>
        {
            var kit = brandKitId is null ? await work.Kits.AsNoTracking().SingleOrDefaultAsync(b => b.IsDefault) : await work.Kit(brandKitId);
            var (skip, take) = Workspace.Page(page, pageSize);
            var all = work.Library.AsNoTracking();
            var found = all.Where(t => (type == null || t.Type == type) && (audienceId == null || t.AudienceId == audienceId));
            return new
            {
                total = await found.CountAsync(), types = await all.Where(t => t.Type != "").Select(t => t.Type).Distinct().ToListAsync(),
                items = (await found.OrderByDescending(t => t.UpdatedAt).ThenBy(t => t.Id).Skip(skip).Take(take).ToListAsync()).Select(t => work.View(t, kit?.Id))
            };
        }).WithSummary("Published templates. previewUrl shows each one in the person's own brand.");
        library.MapGet("/templates/{id:int}", async (int id, int? brandKitId, Workspace work) => work.View(await work.Template(id), brandKitId is null ? (await work.Kits.SingleOrDefaultAsync(b => b.IsDefault))?.Id : (await work.Kit(brandKitId)).Id));
        library.MapPost("/templates/suggest", async (SuggestInput i, Workspace work, AiTasks tasks, CancellationToken cancel) =>
        {
            var templates = await work.Library.AsNoTracking().Where(t => i.AudienceId == null || t.AudienceId == null || t.AudienceId == i.AudienceId).OrderByDescending(t => t.UpdatedAt).ThenBy(t => t.Id).Take(100).ToListAsync(cancel);
            if (templates.Count == 0) return new { picks = Array.Empty<object>(), tone = "Friendly" };
            var kit = await work.Kits.SingleOrDefaultAsync(b => b.IsDefault, cancel);
            var answer = await tasks.Suggest(Text.Block(i.Brief, 1500, "brief", true), templates, kit is null ? null : Workspace.Business(kit), await work.Audience(i.AudienceId, kit?.AudienceId), cancel);
            return (object)new { picks = answer.Picks.Select(p => new { p.Reason, template = work.View(templates.Single(t => t.Id.ToString() == p.Id), kit?.Id) }), answer.Tone };
        }).RequireRateLimiting("ai").WithSummary("The AI picks the templates that suit what the person wants to post.");

        /* ---------- designs ---------- */

        var designs = user.MapGroup("/designs").WithTags("Designs");
        designs.MapPost("/from-template", async (FromTemplateInput i, Workspace work, AiTasks tasks, CancellationToken cancel) =>
        {
            var kit = await work.Kit(i.BrandKitId);
            var template = await work.Template(i.TemplateId);
            var design = DesignRules.StartFrom(Design.FromJson(template.DesignJson));
            if (!i.Personalise) return new { design, pictures = work.Pictures(design), templateId = template.Id };
            var copy = await tasks.Copy(Text.Block(i.Topic, 1500, "topic"), Tone(i.Tone), Known(i.Networks), design, template.Name, template.Type, Workspace.Business(kit), await work.Audience(kit.AudienceId, template.AudienceId), cancel);
            design = DesignRules.WithTexts(design, copy.Texts);
            return (object)new { design, pictures = work.Pictures(design), templateId = template.Id, copy.Caption, copy.ShortCaption, copy.Hashtags, copy.Missing };
        }).RequireRateLimiting("ai").WithSummary("Start from one template. With \"personalise\" the AI rewrites its texts for this business and adds a caption.");
        designs.MapPost("/generate", async (GenerateInput i, Workspace work, AiTasks tasks, CancellationToken cancel) =>
        {
            var kit = await work.Kit(i.BrandKitId);
            var brief = new DesignBrief(Text.Block(i.Brief, 2000, "brief", true), Text.Line(i.Type, 60, "type"), Text.Line(i.Occasion, 100, "occasion"), Text.Line(i.Style, 200, "style"), Math.Clamp(i.Count ?? 2, 1, 3), i.WantPicture);
            return new { options = await tasks.Create(brief, Workspace.Business(kit), await work.Audience(i.AudienceId, kit.AudienceId), cancel) };
        }).RequireRateLimiting("ai").WithSummary("Whole new designs from a description, using the brand kit and the audience's guidance.");
        designs.MapPost("/combine", async (CombineInput i, Workspace work, AiTasks tasks, CancellationToken cancel) =>
        {
            var kit = await work.Kit(i.BrandKitId);
            var picks = i.Picks ?? [];
            if (picks.Count == 0 || picks.Keys.Except(DesignRules.Parts).Any()) throw ApiException.Bad($"\"picks\" must name parts from: {string.Join(", ", DesignRules.Parts)}.");
            var ids = picks.Values.Distinct().ToList();
            var templates = await work.Library.AsNoTracking().Where(t => ids.Contains(t.Id)).ToDictionaryAsync(t => t.Id, cancel);
            if (templates.Count != ids.Count) throw ApiException.NotFound("One of the templates");
            var sources = templates.ToDictionary(t => t.Key, t => Design.FromJson(t.Value.DesignJson));
            foreach (var (part, id) in picks) if (part != "background" && sources[id].Role(part) is null) throw ApiException.Bad($"The template \"{templates[id].Name}\" has no {part}.");
            var design = DesignRules.StartFrom(DesignRules.Combine(picks.ToDictionary(p => p.Key, p => sources[p.Value])));
            if (!i.Arrange) return new { design, pictures = work.Pictures(design) };
            var parts = picks.Select(p => (object)new { part = p.Key, template = templates[p.Value].Name });
            var answer = await tasks.Combine(design, parts, Text.Block(i.Topic, 1500, "topic"), Text.Block(i.Instruction, 1000, "instruction"), Workspace.Business(kit), await work.Audience(i.AudienceId, kit.AudienceId), cancel);
            return (object)new { answer.Design, pictures = work.Pictures(answer.Design), answer.Summary };
        }).RequireRateLimiting("ai").WithSummary("One design from parts of several templates. With \"arrange\" the AI makes the parts fit together.");
        designs.MapPost("/refine", async (RefineInput i, Workspace work, AiTasks tasks, CancellationToken cancel) =>
        {
            var kit = await work.Kit(i.BrandKitId);
            var answer = await tasks.Refine(await work.Accept(i.Design), Text.Block(i.Instruction, 1000, "instruction", true), Text.Block(i.Topic, 1500, "topic"), Workspace.Business(kit), await work.Audience(i.AudienceId, kit.AudienceId), cancel);
            return new { answer.Design, answer.PicturePrompt, answer.Summary, pictures = work.Pictures(answer.Design) };
        }).RequireRateLimiting("ai").WithSummary("Change a design in plain words.");
        designs.MapPost("/copy", async (CopyInput i, Workspace work, AiTasks tasks, CancellationToken cancel) =>
        {
            var kit = await work.Kit(i.BrandKitId);
            var design = i.Design is null ? null : await work.Accept(i.Design);
            var template = i.TemplateId is { } id ? await work.Template(id) : null;
            var copy = await tasks.Copy(Text.Block(i.Topic, 1500, "topic"), Tone(i.Tone), Known(i.Networks), design, template?.Name ?? "", template?.Type ?? "", Workspace.Business(kit), await work.Audience(i.AudienceId, kit.AudienceId, template?.AudienceId), cancel);
            return new { design = design is null ? null : DesignRules.WithTexts(design, copy.Texts), copy.Texts, copy.Caption, copy.ShortCaption, copy.Hashtags, copy.Missing };
        }).RequireRateLimiting("ai").WithSummary("Write the texts and the caption. \"missing\" lists facts the reader needs that were not given.");
        designs.MapPost("/picture", async (PictureInput i, MarketplaceDb db, Workspace work, AiTasks tasks, CancellationToken cancel) => await AdminEndpoints.MakePicture(i, await work.Kit(i.BrandKitId), tasks, db, work, cancel))
            .RequireRateLimiting("ai").WithSummary("Create a picture for a design and place it.");
        designs.MapPost("/render", async (RenderInput i, Workspace work, CancellationToken cancel) =>
            Results.Bytes(await work.Draw(await work.Accept(i.Design), await work.Look(await work.Kit(i.BrandKitId)), AdminEndpoints.Size(i.Size), cancel), "image/jpeg")).WithSummary("Draw a design in the person's brand, as a JPEG. This is exactly what gets published.");
    }

    static string Tone(string? tone) => string.IsNullOrEmpty(tone) ? "Friendly" : AiTasks.Tones.Contains(tone) ? tone : throw ApiException.Bad($"\"tone\" must be one of: {string.Join(", ", AiTasks.Tones)}.");

    public static List<string> Known(string[]? networks)
    {
        var list = (networks ?? []).Distinct().ToList();
        return list.Except(Networks.All).FirstOrDefault() is { } unknown ? throw ApiException.Bad($"\"{Text.Cut(unknown, 40)}\" is not a network. Use: {string.Join(", ", Networks.All)}.") : list;
    }

    static async Task<object> SaveKit(BrandKit kit, KitInput i, MarketplaceDb db, Workspace work)
    {
        var isNew = kit.ClientId == 0;
        if (isNew && await work.Kits.CountAsync() >= 50) throw ApiException.Conflict("You can have at most 50 brand kits.");
        if (i.Name is not null) kit.Name = Text.Line(i.Name, 100, "name", true);
        if (i.Tagline is not null) kit.Tagline = Text.Line(i.Tagline, 120, "tagline");
        if (i.Description is not null) kit.Description = Text.Block(i.Description, 2000, "description");
        kit.PrimaryColor = Text.Color(i.PrimaryColor, kit.PrimaryColor, "primaryColor");
        kit.SecondaryColor = Text.Color(i.SecondaryColor, kit.SecondaryColor, "secondaryColor");
        if (i.LogoMediaId is not null && (kit.LogoMediaId = i.LogoMediaId == 0 ? null : i.LogoMediaId) is { } logo) await work.CheckPictures(logo);
        if (i.AudienceId is not null) { kit.AudienceId = i.AudienceId == 0 ? null : i.AudienceId; await work.Audience(kit.AudienceId); }
        kit.UpdatedAt = DateTime.UtcNow;
        if (isNew) db.Add(kit);
        var wasDefault = kit.IsDefault;
        await db.InTransaction(async () =>
        {
            await db.TakeTurns();
            if (!wasDefault && (i.IsDefault == true || !await work.Kits.AnyAsync(b => b.IsDefault)))
            {
                await work.Kits.Where(b => b.IsDefault && b.Id != kit.Id).ExecuteUpdateAsync(s => s.SetProperty(b => b.IsDefault, false));
                kit.IsDefault = true;
            }
            await db.SaveChangesAsync();
        });
        return work.View(kit);
    }
}
