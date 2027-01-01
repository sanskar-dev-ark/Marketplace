using Marketplace.Api.Data;
using Marketplace.Api.Designs;
using Marketplace.Api.Posts;
using Marketplace.Api.Security;
using Marketplace.Api.Social;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace Marketplace.Api.Endpoints;

public sealed record StartInput(string? ReturnUrl);
public sealed record FinishInput(string? State, string? Code);
public sealed record SelectInput(string? Id);
/// <param name="Action">"draft" (default), "schedule" (needs scheduledAt) or "now".</param>
/// <param name="VideoMediaId">From POST /v1/videos. The design is then the cover, shown where a network takes no video.</param>
/// <param name="CoverAtMs">The moment of the video that is its cover.</param>
public sealed record PostInput(string? Action, string? Caption, string[]? Networks, Design? Design, int? BrandKitId, int? TemplateId, DateTimeOffset? ScheduledAt, int? VideoMediaId = null, int? CoverAtMs = null);

/// <summary>For end users: social accounts, posts and the calendar.</summary>
public static class PostEndpoints
{
    public static void Map(IEndpointRouteBuilder app)
    {
        var user = app.MapGroup("/v1").RequireAuthorization(Access.User).RequireRateLimiting("person");

        /* ---------- social accounts ---------- */

        var social = user.MapGroup("/connections").WithTags("Social accounts");
        social.MapGet("", async (Connector connector) => await connector.List());
        social.MapPost("/{network}/start", async (string network, StartInput i, Connector connector) => new { signInUrl = await connector.Start(network, i.ReturnUrl ?? "") })
            .WithSummary("Step 1. Send the person to signInUrl. They come back to your returnUrl with network, state, and code or error in the address.");
        social.MapPost("/{network}/finish", async (string network, FinishInput i, Connector connector) => await connector.Finish(network, i.State, i.Code))
            .WithSummary("Step 2. Hand over the state and code from the address. If needsChoice is true, let the person pick from /choices.");
        social.MapGet("/{network}/choices", async (string network, Connector connector) => await connector.Choices(network));
        social.MapPost("/{network}/select", async (string network, SelectInput i, Connector connector) => { await connector.Choose(network, i.Id ?? ""); return Results.NoContent(); });
        social.MapDelete("/{network}", async (string network, Connector connector) => { await connector.Disconnect(network); return Results.NoContent(); });
        social.MapGet("/{network}/activity", async (string network, Connector connector) =>
        {
            try { return await connector.Read(network); } catch (NetworkException e) { throw new ApiException(502, e.NeedsReconnect ? "reconnect" : "network_failed", e.Message); }
        }).WithSummary("Recent posts on the account, and for Google the reviews and rating.");

        // The network sends the browser here. It carries no token, so it only passes the person on.
        app.MapGet("/oauth/{network}/callback", async (string network, string? state, string? code, string? error, Connector connector) =>
            await connector.PassOn(network, state, code, error) is { } next ? Results.Redirect(next) : Results.Text("This sign-in link is not valid any more. Close this window and start again.", statusCode: 400))
            .RequireRateLimiting("public").ExcludeFromDescription();

        /* ---------- posts ---------- */

        user.MapPost("/videos", (HttpRequest request, Workspace work, CancellationToken cancel) => work.AddVideo(request, cancel)).WithMetadata(new RequestSizeLimitAttribute(Limits.Video + 1024)).WithTags("Posts")
            .WithSummary("Upload a video for a post as the request body: a plain MP4 (H.264, AAC, index first), 3 seconds to 10 minutes, at most 100 MB.");

        var posts = user.MapGroup("/posts").WithTags("Posts");
        posts.MapGet("", async (string? status, int? page, int? pageSize, MarketplaceDb db, Workspace work, Caller caller) =>
        {
            PostStatus? wanted = status is null ? null : Enum.GetValues<PostStatus>().Where(v => v.ToString().Equals(status, StringComparison.OrdinalIgnoreCase)).Cast<PostStatus?>().FirstOrDefault()
                ?? throw ApiException.Bad($"\"status\" must be one of: {string.Join(", ", Enum.GetNames<PostStatus>()).ToLowerInvariant()}.");
            var (skip, take) = Workspace.Page(page, pageSize);
            var mine = db.Posts.AsNoTracking().Where(p => p.UserId == caller.UserId && (wanted == null || p.Status == wanted));
            return new { total = await mine.CountAsync(), items = (await mine.Include(p => p.Results).Include(p => p.Video).OrderByDescending(p => p.UpdatedAt).ThenByDescending(p => p.Id).Skip(skip).Take(take).ToListAsync()).Select(p => View(p, work, false)) };
        });
        posts.MapGet("/{id:int}", async (int id, MarketplaceDb db, Workspace work, Caller caller) => View(await Find(id, db, caller), work, true));
        posts.MapPost("", async (PostInput i, MarketplaceDb db, Workspace work, Connector connector, Publisher publisher, Caller caller) =>
        {
            if (await db.Posts.CountAsync(p => p.UserId == caller.UserId) >= Limits.PostsPerUser) throw ApiException.Conflict("You have reached the limit of stored posts. Delete some old ones first; what is on the networks stays there.");
            var post = new Post { UserId = caller.UserId };
            db.Add(post);
            return await Save(post, i, db, work, connector, publisher);
        }).WithSummary("Save a draft, schedule a post, or publish it now. We draw the picture from the design.");
        posts.MapPut("/{id:int}", async (int id, PostInput i, MarketplaceDb db, Workspace work, Connector connector, Publisher publisher, Caller caller) =>
        {
            var post = await Find(id, db, caller);
            if (post.Status is not (PostStatus.Draft or PostStatus.Scheduled)) throw ApiException.Conflict("This post was already published or is being published. Make a new one instead.");
            return await Save(post, i, db, work, connector, publisher);
        }).WithSummary("Replace a draft or scheduled post. Send the whole post.");
        posts.MapPost("/{id:int}/retry", async (int id, MarketplaceDb db, Workspace work, Connector connector, Publisher publisher, Caller caller) =>
        {
            var post = await Find(id, db, caller);
            if (post.Status != PostStatus.Failed) throw ApiException.Conflict("Only a post that failed can be tried again.");
            var failed = post.Results.Where(r => r.Status == ResultStatus.Failed).ToList();
            await CheckNetworks(failed.Select(r => r.Network), DateTime.UtcNow, connector);
            db.RemoveRange(failed);
            (post.Status, post.ScheduledAt) = (PostStatus.Scheduled, DateTime.UtcNow);
            await db.SaveChangesAsync();
            publisher.Wake();
            return View(post, work, true);
        }).WithSummary("Try the networks that failed again. Where the message says the post may have gone out, look at the page first.");
        posts.MapDelete("/{id:int}", async (int id, MarketplaceDb db, Caller caller) =>
        {
            var post = await Find(id, db, caller);
            if (post.Status == PostStatus.Publishing) throw ApiException.Conflict("This post is being published right now.");
            await RemoveImage(post, db);
            var video = post.VideoMediaId;
            db.Remove(post);
            await db.SaveChangesAsync();
            await RemoveVideo(video, db);
            return Results.NoContent();
        }).WithSummary("Delete a post here. What is already on a network stays there.");

        /* ---------- calendar ---------- */

        user.MapGet("/calendar", async (DateTimeOffset from, DateTimeOffset to, MarketplaceDb db, Workspace work, Connector connector, Caller caller) =>
        {
            var (start, end) = (from.UtcDateTime, to.UtcDateTime);
            if (end <= start || end - start > TimeSpan.FromDays(100)) throw ApiException.Bad("\"to\" must be after \"from\", at most 100 days later.");
            var mine = await db.Posts.AsNoTracking().Include(p => p.Results).Include(p => p.Video).Where(p => p.UserId == caller.UserId && p.Status != PostStatus.Draft && (p.PublishedAt ?? p.ScheduledAt) >= start && (p.PublishedAt ?? p.ScheduledAt) < end).ToListAsync();
            var ours = (await db.PostResults.Where(r => r.ExternalId != "" && db.Posts.Any(p => p.Id == r.PostId && p.UserId == caller.UserId)).Select(r => new { r.Network, r.ExternalId }).ToListAsync()).Select(r => (r.Network, r.ExternalId)).ToHashSet();
            var elsewhere = new List<object>();
            var problems = new List<object>();
            foreach (var network in await connector.Readable())
                try
                {
                    elsewhere.AddRange((await connector.Read(network)).Posts.Where(p => p.At >= start && p.At < end && !ours.Contains((network, p.Id))).Select(p => new { network, p.Id, p.Text, p.ImageUrl, p.Url, at = p.At, p.Likes, p.Comments }));
                }
                catch (NetworkException e) { problems.Add(new { network, message = e.Message, e.NeedsReconnect }); }
            return new { posts = mine.OrderBy(p => p.PublishedAt ?? p.ScheduledAt).Select(p => View(p, work, false)), fromNetworks = elsewhere, problems };
        }).WithTags("Posts").WithSummary("Posts made here, plus what was posted directly on the connected accounts. One network failing does not stop the rest.");
    }

    static async Task<Post> Find(int id, MarketplaceDb db, Caller caller) =>
        await db.Posts.Include(p => p.Results).Include(p => p.Video).SingleOrDefaultAsync(p => p.Id == id && p.UserId == caller.UserId) ?? throw ApiException.NotFound("That post");

    static object View(Post p, Workspace work, bool full)
    {
        var design = full && p.DesignJson is not null ? Design.FromJson(p.DesignJson) : null;
        return new
        {
            p.Id, p.Status, p.Caption, networks = p.Networks.Split(' ', StringSplitOptions.RemoveEmptyEntries), p.BrandKitId, p.TemplateId, imageUrl = work.Link(p.ImageMediaId), video = p.Video is null ? null : new { p.Video.Id, url = work.VideoLink(p.Video.Id), p.Video.Width, p.Video.Height }, p.CoverAtMs, p.ScheduledAt, p.PublishedAt, p.UpdatedAt,
            results = p.Results.Select(r => Result(r, p.Caption, p.VideoMediaId is not null)), design, pictures = design is null ? null : work.Pictures(design)
        };
    }

    // What to do by hand follows from the caption, so it is worked out here instead of being stored with every post.
    static object Result(PostResult r, string caption, bool video)
    {
        var (message, url) = r.Status == ResultStatus.ByHand ? Networks.HandSteps(r.Network, caption, video) : (r.Message, r.Url);
        return new { r.Network, r.Status, url, message, r.At };
    }

    static async Task RemoveImage(Post post, MarketplaceDb db)
    {
        if (post.ImageMediaId is { } old && await db.Media.SingleOrDefaultAsync(m => m.Id == old) is { } media) db.Remove(media);
        (post.Image, post.ImageMediaId) = (null, null);
    }

    /// <summary>"Post again" gives two posts the same video: it goes with the last of them.</summary>
    static async Task RemoveVideo(int? id, MarketplaceDb db)
    {
        if (id is { } old) await db.Media.Where(m => m.Id == old && !db.Posts.Any(p => p.VideoMediaId == old)).ExecuteDeleteAsync();
    }

    static async Task CheckNetworks(IEnumerable<string> networks, DateTime at, Connector connector)
    {
        var usable = await connector.Usable(at);
        if (networks.FirstOrDefault(n => !usable.Contains(n)) is { } missing) throw new ApiException(409, "not_connected", $"{Networks.Label(missing)} is not connected, or its login will have ended by then. Connect it first.");
    }

    static async Task<object> Save(Post post, PostInput i, MarketplaceDb db, Workspace work, Connector connector, Publisher publisher)
    {
        var action = i.Action ?? "draft";
        if (action is not ("draft" or "schedule" or "now")) throw ApiException.Bad("\"action\" must be \"draft\", \"schedule\" or \"now\".");
        var networks = UserEndpoints.Known(i.Networks);
        post.Caption = Text.Block(i.Caption, Limits.Caption, "caption");
        post.Networks = string.Join(' ', networks);
        var now = DateTime.UtcNow;
        post.ScheduledAt = action == "now" ? now : action == "schedule" ? i.ScheduledAt?.UtcDateTime ?? throw ApiException.Bad("\"scheduledAt\" is required.") : null;
        if (action != "draft")
        {
            if (action == "schedule" && (post.ScheduledAt < now.AddMinutes(-1) || post.ScheduledAt > now.AddYears(1))) throw ApiException.Bad("\"scheduledAt\" must be in the future, within a year.");
            if (networks.Count == 0) throw ApiException.Bad("Choose at least one network.");
            if (post.Caption == "" && i.Design is null) throw ApiException.Bad("A post needs a caption or a design.");
            foreach (var n in networks)
            {
                if (post.Caption.Length > Networks.CaptionLimit(n)) throw ApiException.Bad($"The caption is too long for {Networks.Label(n)}: {post.Caption.Length} of {Networks.CaptionLimit(n)} characters.", "caption_too_long");
                if (n == "instagram" && i.Design is null) throw ApiException.Bad("Instagram posts need a picture.");
                if (n is "linkedin" or "google_business" && post.Caption == "") throw ApiException.Bad($"{Networks.Label(n)} posts need a caption.");
            }
            await CheckNetworks(networks, post.ScheduledAt!.Value, connector);
        }
        if (i.VideoMediaId is not null && i.Design is null) throw ApiException.Bad("A video needs a design as its cover.");
        if (i.CoverAtMs is < 0 or > 600_000) throw ApiException.Bad("\"coverAtMs\" must be a moment of the video.");
        var before = post.VideoMediaId;
        post.Video = i.VideoMediaId is { } wanted ? await work.PostVideo(wanted) : null;
        post.VideoMediaId = post.Video?.Id;
        post.CoverAtMs = post.Video is null ? null : i.CoverAtMs;
        if (i.TemplateId is { } templateId) await work.Template(templateId);
        post.TemplateId = i.TemplateId;
        await RemoveImage(post, db);
        if (i.Design is null) (post.DesignJson, post.BrandKitId) = (null, null);
        else
        {
            var design = await work.Accept(i.Design);
            var kit = await work.Kit(i.BrandKitId);
            var picture = await work.Draw(design, await work.Look(kit));
            (post.DesignJson, post.BrandKitId) = (design.ToJson(), kit.Id);
            // Drawn now, so what was approved is what goes out, even if the brand kit changes later.
            post.Image = work.Store((picture, "image/jpeg", 1080, 1080), post.UserId);
        }
        post.Status = action == "draft" ? PostStatus.Draft : PostStatus.Scheduled;
        post.UpdatedAt = now;
        await db.SaveChangesAsync();
        if (before != post.VideoMediaId) await RemoveVideo(before, db);
        if (action == "now") publisher.Wake();
        return View(post, work, true);
    }
}
