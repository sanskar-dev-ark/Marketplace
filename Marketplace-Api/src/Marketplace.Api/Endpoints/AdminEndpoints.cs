using System.Text.Json;
using System.Text.Json.Nodes;
using Marketplace.Api.Ai;
using Marketplace.Api.Data;
using Marketplace.Api.Designs;
using Marketplace.Api.Security;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace Marketplace.Api.Endpoints;

public sealed record AudienceInput(string? Name, string? Description, string? Guidance);
/// <param name="AudienceId">Leave out to keep; send 0 to clear.</param>
/// <param name="Version">The version you loaded. If someone else saved in between, you get a 409 instead of overwriting them.</param>
public sealed record TemplateInput(string? Name, string? Type, string? Description, int? AudienceId, bool? Published, Design? Design, string? Version);
public sealed record AdminGenerateInput(string? Brief, string? Type, string? Occasion, string? Style, int? Count, bool WantPicture, int? AudienceId);
public sealed record RefineInput(Design? Design, string? Instruction, string? Topic, int? AudienceId, int? BrandKitId);
public sealed record PictureInput(Design? Design, string? Subject, string? Topic, int? AudienceId, int? BrandKitId);
public sealed record RenderInput(Design? Design, int? BrandKitId, int? Size);

/// <summary>For the client app's own staff: audiences and the template library.</summary>
public static class AdminEndpoints
{
    public static void Map(IEndpointRouteBuilder app)
    {
        var admin = app.MapGroup("/v1/admin").RequireAuthorization(Access.Admin).RequireRateLimiting("person").WithTags("Admin");

        /* ---------- audiences ---------- */

        admin.MapGet("/audiences", async (MarketplaceDb db) => await db.Audiences.AsNoTracking().OrderBy(a => a.Name).Select(a => new { a.Id, a.Name, a.Description, a.Guidance, templates = db.Templates.Count(t => t.AudienceId == a.Id), a.UpdatedAt }).ToListAsync());
        admin.MapPost("/audiences", async (AudienceInput input, MarketplaceDb db) => Results.Ok(await SaveAudience(new(), input, db)));
        admin.MapPatch("/audiences/{id:int}", async (int id, AudienceInput input, MarketplaceDb db) =>
            await SaveAudience(await db.Audiences.SingleOrDefaultAsync(a => a.Id == id) ?? throw ApiException.NotFound("That audience"), input, db));
        admin.MapDelete("/audiences/{id:int}", async (int id, MarketplaceDb db) =>
        {
            var audience = await db.Audiences.SingleOrDefaultAsync(a => a.Id == id) ?? throw ApiException.NotFound("That audience");
            if (await db.Templates.AnyAsync(t => t.AudienceId == id)) throw ApiException.Conflict("Templates still use this audience. Move them to another one first.");
            await db.BrandKits.Where(b => b.AudienceId == id).ExecuteUpdateAsync(s => s.SetProperty(b => b.AudienceId, (int?)null));
            db.Remove(audience);
            await db.SaveChangesAsync();
            return Results.NoContent();
        });

        /* ---------- templates ---------- */

        admin.MapGet("/templates", async (string? type, int? audienceId, bool? published, int? page, int? pageSize, Workspace work) =>
        {
            var (skip, take) = Workspace.Page(page, pageSize);
            var found = work.Library.AsNoTracking().Where(t => (type == null || t.Type == type) && (audienceId == null || t.AudienceId == audienceId) && (published == null || t.Published == published));
            return new { total = await found.CountAsync(), items = (await found.OrderByDescending(t => t.UpdatedAt).ThenBy(t => t.Id).Skip(skip).Take(take).ToListAsync()).Select(t => work.View(t, null)) };
        });
        admin.MapGet("/templates/{id:int}", async (int id, Workspace work) => work.View(await work.Template(id), null));
        admin.MapPost("/templates", async (TemplateInput input, MarketplaceDb db, Workspace work) =>
        {
            var template = new Template();
            db.Add(template);
            template.DesignJson = (await work.Accept(input.Design)).ToJson();
            return Results.Ok(await SaveTemplate(template, input with { Name = input.Name ?? "", Design = null }, db, work));
        }).WithSummary("Save a template, made by the AI or by hand. It is a draft until \"published\" is true.");
        admin.MapPatch("/templates/{id:int}", async (int id, TemplateInput input, MarketplaceDb db, Workspace work) => await SaveTemplate(await work.Template(id), input, db, work));
        admin.MapDelete("/templates/{id:int}", async (int id, MarketplaceDb db, Workspace work) =>
        {
            db.Remove(await work.Template(id));
            db.Log("template.deleted", id.ToString());
            await db.SaveChangesAsync();
            return Results.NoContent();
        });

        /* ---------- one element at a time ---------- */

        admin.MapPost("/templates/{id:int}/elements", async (int id, Element element, int? at, MarketplaceDb db, Workspace work) => await EditDesign(id, null, db, work, design =>
        {
            if (element.Type != "shape" && design.Elements.Any(e => e.Role == (element.Type == "text" ? element.Role : element.Type))) throw ApiException.Conflict("The design already has one of these. Change that one instead.");
            element.Id = null;
            design.Elements.Insert(Math.Clamp(at ?? design.Elements.Count, 0, design.Elements.Count), element);
        }, 1)).WithSummary("Add an element. \"at\" is its place in the drawing order, 0 being the back; on top if left out.");
        admin.MapPatch("/templates/{id:int}/elements/{elementId}", async (int id, string elementId, JsonObject change, int? at, string? version, MarketplaceDb db, Workspace work) => await EditDesign(id, version, db, work, design =>
        {
            var index = design.Elements.FindIndex(e => e.Id == elementId);
            if (index < 0) throw ApiException.NotFound("That element");
            var next = Merge(design.Elements[index], change);
            // What an element is cannot be changed, only how it looks and what it says.
            (next.Id, next.Type, next.Role) = (elementId, design.Elements[index].Type, design.Elements[index].Role);
            design.Elements.RemoveAt(index);
            design.Elements.Insert(Math.Clamp(at ?? index, 0, design.Elements.Count), next);
        }, 0)).WithSummary("Change any property of one element: text, colour, size, position. \"at\" moves it in the drawing order.");
        admin.MapDelete("/templates/{id:int}/elements/{elementId}", async (int id, string elementId, MarketplaceDb db, Workspace work) => await EditDesign(id, null, db, work, design =>
        {
            if (design.Elements.RemoveAll(e => e.Id == elementId) == 0) throw ApiException.NotFound("That element");
        }, -1));
        admin.MapPatch("/templates/{id:int}/background", async (int id, JsonObject change, MarketplaceDb db, Workspace work) => await EditDesign(id, null, db, work, design => design.Background = Merge(design.Background, change), 0));

        /* ---------- AI ---------- */

        var ai = admin.MapGroup("/ai").RequireRateLimiting("ai");
        ai.MapPost("/generate", async (AdminGenerateInput i, AiTasks tasks, Workspace work, CancellationToken cancel) =>
        {
            var brief = new DesignBrief(Text.Block(i.Brief, 2000, "brief", true), Text.Line(i.Type, 60, "type"), Text.Line(i.Occasion, 100, "occasion"), Text.Line(i.Style, 200, "style"), Math.Clamp(i.Count ?? 3, 1, 4), i.WantPicture);
            var options = await tasks.Create(brief, null, await work.Audience(i.AudienceId), cancel);
            return new { options };
        }).WithSummary("New template designs from a description. Nothing is saved; send the one you like to POST /v1/admin/templates.");
        ai.MapPost("/refine", async (RefineInput i, AiTasks tasks, Workspace work, CancellationToken cancel) =>
        {
            var design = await work.Accept(i.Design);
            var refined = await tasks.Refine(design, Text.Block(i.Instruction, 1000, "instruction", true), "", null, await work.Audience(i.AudienceId), cancel);
            return new { refined.Design, refined.PicturePrompt, refined.Summary, pictures = work.Pictures(refined.Design) };
        }).WithSummary("Change a design in plain words, e.g. \"make the headline bigger and move the logo to the top\".");
        ai.MapPost("/picture", async (PictureInput i, AiTasks tasks, MarketplaceDb db, Workspace work, CancellationToken cancel) => await MakePicture(i, null, tasks, db, work, cancel))
            .WithSummary("Create a picture for a design and place it. \"subject\" is what the picture shows, usually the picturePrompt you got back.");

        admin.MapPost("/media", Upload).WithMetadata(new RequestSizeLimitAttribute(PictureCheck.MaxUpload + 1024)).WithSummary("Upload a PNG, JPEG or WebP as the request body.");
        admin.MapPost("/render", async (RenderInput i, Workspace work, CancellationToken cancel) =>
            Results.Bytes(await work.Draw(await work.Accept(i.Design), Workspace.Sample, Size(i.Size), cancel), "image/jpeg")).WithSummary("Draw a design as a JPEG, with a sample brand.");
    }

    public static int Size(int? size) => Math.Clamp(size ?? 1080, 200, 1080);

    public static async Task<object> MakePicture(PictureInput i, BrandKit? kit, AiTasks tasks, MarketplaceDb db, Workspace work, CancellationToken cancel)
    {
        var design = await work.Accept(i.Design);
        var audience = await work.Audience(i.AudienceId, kit?.AudienceId);
        var bytes = await tasks.Picture(Text.Block(i.Subject, 1500, "subject", true), Text.Block(i.Topic, 1500, "topic"), design, kit is null ? null : Workspace.Business(kit), audience, kit, cancel);
        var media = await work.AddPicture(bytes, false);
        await db.SaveChangesAsync(cancel);
        var placed = DesignRules.PlacePicture(design, media.Id);
        return new { media = work.View(media), design = placed, pictures = work.Pictures(placed) };
    }

    public static async Task<object> Upload(HttpRequest request, bool? logo, MarketplaceDb db, Workspace work, CancellationToken cancel)
    {
        using var body = new MemoryStream();
        var buffer = new byte[81920];
        for (int read; (read = await request.Body.ReadAsync(buffer, cancel)) > 0;)
        {
            if (body.Length + read > PictureCheck.MaxUpload) throw new ApiException(413, "too_large", "The picture can be at most 8 MB.");
            body.Write(buffer, 0, read);
        }
        var media = await work.AddPicture(body.ToArray(), logo ?? false);
        await db.SaveChangesAsync(cancel);
        return work.View(media);
    }

    static async Task<object> SaveAudience(Audience audience, AudienceInput input, MarketplaceDb db)
    {
        var isNew = audience.ClientId == 0;
        if (isNew || input.Name is not null) audience.Name = Text.Line(input.Name, 80, "name", true);
        if (input.Description is not null) audience.Description = Text.Block(input.Description, 500, "description");
        if (input.Guidance is not null) audience.Guidance = Text.Block(input.Guidance, 4000, "guidance");
        if (await db.Audiences.AnyAsync(a => a.Name == audience.Name && a.Id != audience.Id)) throw ApiException.Conflict("There is already an audience with this name.");
        audience.UpdatedAt = DateTime.UtcNow;
        if (isNew) db.Add(audience);
        await db.SaveChangesAsync();
        return new { audience.Id, audience.Name, audience.Description, audience.Guidance, audience.UpdatedAt };
    }

    static void Expect(Template template, string? version)
    {
        if (version is not null && version != Convert.ToBase64String(template.Version)) throw ApiException.Conflict("Someone else changed this template. Load it again.");
    }

    static async Task<object> SaveTemplate(Template t, TemplateInput i, MarketplaceDb db, Workspace work)
    {
        Expect(t, i.Version);
        if (i.Name is not null) t.Name = Text.Line(i.Name, 80, "name", true);
        if (i.Type is not null) t.Type = Text.Line(i.Type, 60, "type");
        if (i.Description is not null) t.Description = Text.Line(i.Description, 300, "description");
        if (i.AudienceId is not null)
        {
            t.AudienceId = i.AudienceId == 0 ? null : i.AudienceId;
            t.Audience = t.AudienceId is null ? null : await db.Audiences.SingleOrDefaultAsync(a => a.Id == t.AudienceId) ?? throw ApiException.NotFound("That audience");
        }
        if (i.Design is not null) t.DesignJson = (await work.Accept(i.Design)).ToJson();
        t.Published = i.Published ?? t.Published;
        if (t.Published && Design.FromJson(t.DesignJson).Role("headline") is null) throw ApiException.Bad("A template needs a headline before it can be published.");
        t.UpdatedAt = DateTime.UtcNow;
        db.Log(t.Published ? "template.saved.published" : "template.saved.draft", $"{t.Id} {t.Name}");
        await db.SaveChangesAsync();
        return work.View(t, null);
    }

    static T Merge<T>(T current, JsonObject change)
    {
        var merged = JsonSerializer.SerializeToNode(current, Design.Json)!.AsObject();
        foreach (var (name, value) in change) merged[name] = value?.DeepClone();
        try { return merged.Deserialize<T>(Design.Json)!; } catch (JsonException) { throw ApiException.Bad("One of the values has the wrong type."); }
    }

    /// <param name="grow">How the number of elements should change. If the design rules dropped something, say so instead of losing it silently.</param>
    static async Task<object> EditDesign(int id, string? version, MarketplaceDb db, Workspace work, Action<Design> edit, int grow)
    {
        var template = await work.Template(id);
        Expect(template, version);
        var design = Design.FromJson(template.DesignJson);
        var before = design.Elements.Count;
        edit(design);
        var next = await work.Accept(design);
        if (next.Elements.Count != before + grow) throw ApiException.Bad("That element is not valid. Check its type and role, and that the design has at most 24 elements.");
        if (template.Published && next.Role("headline") is null) throw ApiException.Bad("A published template needs a headline.");
        template.DesignJson = next.ToJson();
        template.UpdatedAt = DateTime.UtcNow;
        await db.SaveChangesAsync();
        return work.View(template, null);
    }
}
