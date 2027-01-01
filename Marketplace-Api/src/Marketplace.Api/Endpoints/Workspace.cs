using Marketplace.Api.Ai;
using Marketplace.Api.Data;
using Marketplace.Api.Designs;
using Marketplace.Api.Security;
using Marketplace.Api.Videos;
using Microsoft.EntityFrameworkCore;

namespace Marketplace.Api.Endpoints;

/// <summary>Loads and saves things for the person making the request. Ownership is checked here, once.</summary>
public sealed class Workspace(MarketplaceDb db, Caller caller, Renderer renderer, PictureLinks links)
{
    static readonly TimeSpan LinkLife = TimeSpan.FromHours(12);

    public Task<EndUser> User() => db.Users.SingleAsync(u => u.Id == caller.UserId);

    /* ---------- brand kits ---------- */

    public IQueryable<BrandKit> Kits => db.BrandKits.Where(b => b.UserId == caller.UserId);

    public async Task<BrandKit> Kit(int? id) => id is { } wanted
        ? await Kits.SingleOrDefaultAsync(b => b.Id == wanted) ?? throw ApiException.NotFound("That brand kit")
        : await Kits.SingleOrDefaultAsync(b => b.IsDefault) ?? throw new ApiException(409, "brand_kit_required", "Create a brand kit first.");

    public static Business Business(BrandKit kit) => new(kit.Name, kit.Tagline, kit.Description);

    public async Task<BrandLook> Look(BrandKit kit) => new(kit.Name, kit.PrimaryColor, kit.SecondaryColor, kit.LogoMediaId is { } id ? (await Bytes([id])).GetValueOrDefault(id) : null);

    /// <summary>What library previews look like to an admin: no real brand.</summary>
    public static readonly BrandLook Sample = new("Your business", Palette.DefaultPrimary, Palette.DefaultSecondary, null);

    public object View(BrandKit k) => new { k.Id, k.Name, k.Tagline, k.Description, k.PrimaryColor, k.SecondaryColor, k.AudienceId, k.IsDefault, k.LogoMediaId, logoUrl = Link(k.LogoMediaId), k.UpdatedAt };

    /* ---------- pictures ---------- */

    const string Video = "video/mp4";

    // Library pictures (no owner) are for everyone in the client app; the rest only for the person who added them.
    IQueryable<Media> Usable => db.Media.Where(m => m.ContentType != Video).Where(m => m.UserId == null || (!caller.IsAdmin && m.UserId == caller.UserId));

    /// <summary>What the person added. Pictures drawn for a post are not their own material.</summary>
    public IQueryable<Media> Own => db.Media.Where(m => m.UserId == caller.UserId && m.ContentType != Video && !db.Posts.Any(p => p.ImageMediaId == m.Id));

    public string? Link(int? mediaId) => mediaId is { } id ? links.For(id, LinkLife) : null;

    public async Task CheckPictures(params IEnumerable<int> ids)
    {
        var wanted = ids.Distinct().ToList();
        if (wanted.Count > 0 && await Usable.CountAsync(m => wanted.Contains(m.Id)) != wanted.Count) throw ApiException.NotFound("A picture used here");
    }

    async Task<Dictionary<int, byte[]>> Bytes(IEnumerable<int> ids)
    {
        var wanted = ids.ToList();
        return wanted.Count == 0 ? [] : await Usable.AsNoTracking().Where(m => wanted.Contains(m.Id)).Select(m => new { m.Id, m.Content.Bytes }).ToDictionaryAsync(m => m.Id, m => m.Bytes);
    }

    /// <summary>Checks and stores a picture. Admin pictures belong to the library. The caller saves.</summary>
    public async Task<Media> AddPicture(byte[] input, bool logo)
    {
        int? owner = caller.IsAdmin ? null : caller.UserId;
        if (owner is not null && await Own.CountAsync() >= Limits.PicturesPerUser) throw ApiException.Conflict("You have reached the limit of stored pictures. Delete some first.");
        return Store(await PictureCheck.CleanInTurn(input, logo), owner);
    }

    public Media Store((byte[] Bytes, string ContentType, int Width, int Height) clean, int? owner)
    {
        var media = new Media { UserId = owner, ContentType = clean.ContentType, Width = (short)clean.Width, Height = (short)clean.Height, Content = new() { Bytes = clean.Bytes } };
        db.Add(media);
        return media;
    }

    public object View(Media m) => new { m.Id, src = $"media:{m.Id}", url = Link(m.Id), m.Width, m.Height };

    /* ---------- videos ---------- */

    // A video is held in memory while it is checked and stored, so only a few are taken at once.
    static readonly SemaphoreSlim VideoTurn = new(6);

    /// <summary>Checks and stores a video of the person making the request, and saves.</summary>
    public async Task<object> AddVideo(HttpRequest request, CancellationToken cancel)
    {
        if (await db.Media.CountAsync(m => m.UserId == caller.UserId && m.ContentType == Video, cancel) >= Limits.VideosPerUser) throw ApiException.Conflict("You have reached the limit of stored videos. Delete some video posts first; what is on the networks stays there.");
        if (request.ContentLength > Limits.Video) throw new ApiException(413, "too_large", $"The video can be at most {Limits.Video / 1024 / 1024} MB.");
        if (!await VideoTurn.WaitAsync(TimeSpan.FromSeconds(30), cancel)) throw new ApiException(503, "busy", "Many videos are being sent right now. Please try again in a minute.");
        try
        {
            using var body = new MemoryStream((int)(request.ContentLength ?? 0));
            var buffer = new byte[81920];
            for (int read; (read = await request.Body.ReadAsync(buffer, cancel)) > 0;)
            {
                if (body.Length + read > Limits.Video) throw new ApiException(413, "too_large", $"The video can be at most {Limits.Video / 1024 / 1024} MB.");
                body.Write(buffer, 0, read);
            }
            var (width, height, seconds) = VideoCheck.Look(body.GetBuffer().AsSpan(0, (int)body.Length));
            var media = Store((body.ToArray(), Video, width, height), caller.UserId);
            db.Database.SetCommandTimeout(TimeSpan.FromMinutes(3));
            await db.SaveChangesAsync(cancel);
            return new { media.Id, url = VideoLink(media.Id), media.Width, media.Height, seconds = Math.Round(seconds, 2) };
        }
        finally { VideoTurn.Release(); }
    }

    public string? VideoLink(int? mediaId) => mediaId is { } id ? links.For(id, LinkLife, "mp4") : null;

    public async Task<Media> PostVideo(int id) => await db.Media.SingleOrDefaultAsync(m => m.Id == id && m.UserId == caller.UserId && m.ContentType == Video) ?? throw ApiException.NotFound("That video");

    /* ---------- designs ---------- */

    /// <summary>A design from a request: put in order, and only with pictures this person may use.</summary>
    public async Task<Design> Accept(Design? raw)
    {
        if (raw is null) throw ApiException.Bad("\"design\" is required.");
        var design = DesignRules.Normalize(raw);
        await CheckPictures(DesignRules.MediaIds(design));
        return design;
    }

    /// <summary>Every design is sent with links to its pictures, so a UI can draw it itself.</summary>
    public Dictionary<string, string> Pictures(Design design) => DesignRules.MediaIds(design).ToDictionary(id => $"media:{id}", id => Link(id)!);

    // Drawing takes real processor time, so only a few run at once and the rest wait their turn.
    static readonly SemaphoreSlim Turn = new(Math.Max(2, Environment.ProcessorCount));

    public async Task<byte[]> Draw(Design design, BrandLook look, int size = 1080, CancellationToken cancel = default)
    {
        var media = await Bytes(DesignRules.MediaIds(design));
        await Turn.WaitAsync(cancel);
        try { return await Task.Run(() => renderer.Render(design, look, media, size), cancel); }
        finally { Turn.Release(); }
    }

    /* ---------- audiences and templates ---------- */

    public async Task<AudienceInfo?> Audience(params int?[] candidates)
    {
        if (candidates.FirstOrDefault(c => c is not null) is not { } id) return null;
        var a = await db.Audiences.AsNoTracking().SingleOrDefaultAsync(a => a.Id == id) ?? throw ApiException.NotFound("That audience");
        return new(a.Name, a.Description, a.Guidance);
    }

    /// <summary>End users only ever see published templates.</summary>
    public IQueryable<Template> Library => db.Templates.Include(t => t.Audience).Where(t => caller.IsAdmin || t.Published);
    public async Task<Template> Template(int id) => await Library.SingleOrDefaultAsync(t => t.Id == id) ?? throw ApiException.NotFound("That template");

    public object View(Template t, int? kitId)
    {
        var design = Design.FromJson(t.DesignJson);
        return new
        {
            t.Id, t.Name, t.Type, t.Description, audience = t.Audience is null ? null : new { t.Audience.Id, t.Audience.Name }, t.Published, t.UpdatedAt, version = Convert.ToBase64String(t.Version),
            design, parts = DesignRules.Parts.Where(p => p == "background" || design.Role(p) is not null), pictures = Pictures(design), previewUrl = links.Preview(t.Id, kitId ?? 0, t.Version)
        };
    }

    public static (int Skip, int Take) Page(int? page, int? pageSize) => ((Math.Clamp(page ?? 1, 1, 10_000) - 1) * Math.Clamp(pageSize ?? 30, 1, 100), Math.Clamp(pageSize ?? 30, 1, 100));
}
