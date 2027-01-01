using Marketplace.Api.Data;
using Marketplace.Api.Security;
using Marketplace.Api.Social;
using Marketplace.Api.Videos;
using Microsoft.EntityFrameworkCore;

namespace Marketplace.Api.Posts;

/// <summary>Publishes posts whose time has come. A post is claimed in the database first, so it goes out once however many
/// servers run this. Every step is saved: if the server stops halfway, a network that already has the post is not sent it again.</summary>
public sealed class Publisher(IServiceScopeFactory scopes, Settings settings, ILogger<Publisher> log) : BackgroundService
{
    static readonly TimeSpan Stuck = TimeSpan.FromMinutes(15);
    readonly SemaphoreSlim wake = new(0, 1);

    /// <summary>"Post now": do not wait for the next round.</summary>
    public void Wake() { try { wake.Release(); } catch (SemaphoreFullException) { } }

    protected override async Task ExecuteAsync(CancellationToken stop)
    {
        if (!settings.RunScheduler) return;
        while (!stop.IsCancellationRequested)
        {
            try { await RunDue(); }
            catch (Exception e) { log.LogError(e, "Publishing round failed"); }
            await wake.WaitAsync(TimeSpan.FromSeconds(15), stop);
        }
    }

    public async Task RunDue()
    {
        List<int> due;
        var now = DateTime.UtcNow;
        var stuck = now - Stuck;
        using (var scope = scopes.CreateScope())
            due = await scope.ServiceProvider.GetRequiredService<MarketplaceDb>().Posts.IgnoreQueryFilters()
                .Where(p => (p.Status == PostStatus.Scheduled && p.ScheduledAt <= now) || (p.Status == PostStatus.Publishing && p.ClaimedAt < stuck)).OrderBy(p => p.ScheduledAt).Take(100).Select(p => p.Id).ToListAsync();
        await Parallel.ForEachAsync(due, new ParallelOptions { MaxDegreeOfParallelism = 4 }, async (id, _) =>
        {
            try { await PublishOne(id); } catch (Exception e) { log.LogError(e, "Post {Post} could not be published", id); }
        });
    }

    async Task PublishOne(int id)
    {
        using var scope = scopes.CreateScope();
        var services = scope.ServiceProvider;
        var db = services.GetRequiredService<MarketplaceDb>();
        var now = DateTime.UtcNow;
        var stuck = now - Stuck;
        var claimed = await db.Posts.IgnoreQueryFilters().Where(p => p.Id == id && ((p.Status == PostStatus.Scheduled && p.ScheduledAt <= now) || (p.Status == PostStatus.Publishing && p.ClaimedAt < stuck)))
            .ExecuteUpdateAsync(s => s.SetProperty(p => p.Status, PostStatus.Publishing).SetProperty(p => p.ClaimedAt, now));
        if (claimed == 0) return;

        var owner = await db.Posts.IgnoreQueryFilters().Where(p => p.Id == id).Select(p => new { p.ClientId, p.UserId }).SingleAsync();
        services.GetRequiredService<Caller>().Become(owner.ClientId, owner.UserId);
        var post = await db.Posts.Include(p => p.Results).SingleAsync(p => p.Id == id);
        var active = await db.Clients.AnyAsync(c => c.Id == owner.ClientId && c.Active);
        var image = post.ImageMediaId is null ? null : (await db.Media.AsNoTracking().Include(m => m.Content).SingleAsync(m => m.Id == post.ImageMediaId)).Content.Bytes;
        var link = post.ImageMediaId is null ? "" : services.GetRequiredService<PictureLinks>().For(post.ImageMediaId.Value, TimeSpan.FromDays(1));
        var video = post.VideoMediaId is not { } videoId ? null : new Film(() => StoredVideo.Open(db, videoId), services.GetRequiredService<PictureLinks>().For(videoId, TimeSpan.FromDays(1), "mp4"), post.CoverAtMs);
        var connector = services.GetRequiredService<Connector>();

        foreach (var network in post.Networks.Split(' ', StringSplitOptions.RemoveEmptyEntries))
        {
            var result = post.Results.Find(r => r.Network == network);
            if (result is not null && result.Status != ResultStatus.Pending) continue;
            if (result is { Status: ResultStatus.Pending }) (result.Status, result.Message) = (ResultStatus.Failed, "Publishing was interrupted. Look at your page before you post again: it may have gone out.");
            else if (result is null)
            {
                result = new PostResult { PostId = post.Id, Network = network, Status = ResultStatus.Pending };
                db.Add(result);
                post.ClaimedAt = DateTime.UtcNow; // a video takes minutes on each network: this one is still at work, not stuck
                await db.SaveChangesAsync();
                await Send(network, result, active, new(post.Caption, image, link, video), connector);
            }
            result.At = DateTime.UtcNow;
            await db.SaveChangesAsync();
        }
        post.Status = post.Results.Any(r => r.Status == ResultStatus.Failed) ? PostStatus.Failed : PostStatus.Published;
        post.PublishedAt = DateTime.UtcNow;
        db.Log("post.published", $"{post.Id} {post.Status}: {string.Join(", ", post.Results.Select(r => $"{r.Network} {r.Status}"))}");
        await db.SaveChangesAsync();
    }

    // Never tried again by itself: a second try could publish the post twice.
    async Task Send(string network, PostResult result, bool active, Outgoing post, Connector connector)
    {
        if (Networks.ByHand(network))
        {
            result.Status = ResultStatus.ByHand;
            return;
        }
        try
        {
            if (!active) throw new NetworkException("This app is not active.");
            if (post.Image is not null && Networks.NeedsPublicImage(network) && !post.ImageUrl.StartsWith("https://") && settings.Social.FakeBase == "") throw new NetworkException($"{Networks.Label(network)} has to fetch the {(post.Film is null || !Networks.TakesVideo(network) ? "picture" : "video")}, so this server needs a public https address.");
            var sent = await connector.Publish(network, post);
            (result.Status, result.ExternalId, result.Url) = (ResultStatus.Published, Text.Plain(sent.ExternalId, 300), Text.Plain(sent.Url, 501) is { Length: <= 500 } url ? url : "");
        }
        catch (Exception e)
        {
            if (e is not NetworkException) log.LogError(e, "Unexpected error while posting to {Network}", network);
            result.Status = ResultStatus.Failed;
            result.Message = e is NetworkException { NoAnswer: false } ? Text.Cut(e.Message, 500) : $"{Networks.Label(network)} did not answer clearly. Look at your page before you post again: it may have gone out.";
        }
    }
}
