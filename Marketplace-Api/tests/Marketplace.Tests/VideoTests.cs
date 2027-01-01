using System.Net;
using Marketplace.Api;
using Cleaner = Marketplace.Api.Data.Cleaner;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Logging.Abstractions;
using static System.Net.Http.HttpMethod;

namespace Marketplace.Tests;

public class VideoTests
{
    static async Task<int> Upload(Person user, byte[]? file = null) => (int)(await user.Post("/v1/videos", file ?? TestVideos.Mp4()))["id"]!;

    [Fact]
    public async Task A_video_goes_out_on_every_network_that_takes_one()
    {
        var app = await App.Get();
        var user = await (await app.NewTenant()).Branded("u");
        var code = "film" + Guid.NewGuid().ToString("N")[..8];
        foreach (var network in new[] { "facebook", "instagram", "linkedin", "google_business" }) Assert.True((bool)(await user.Connect(network, code))["connected"]!);
        var file = TestVideos.Mp4();
        var video = await Upload(user, file);
        var post = await user.Post("/v1/posts", new { action = "now", caption = "Watch {this}", networks = new[] { "facebook", "instagram", "linkedin", "google_business", "x", "youtube" }, design = TestPictures.Design(), videoMediaId = video, coverAtMs = 2500 });
        Assert.Equal((video, 720, 1280), ((int)post["video"]!["id"]!, (int)post["video"]!["width"]!, (int)post["video"]!["height"]!));
        var done = await user.Finished(post["id"]!.ToString());
        Assert.True(done["status"]!.ToString() == "published", done["results"]!.ToJsonString());
        var results = done["results"]!.AsArray().ToDictionary(r => r!["network"]!.ToString(), r => r!);

        Assert.Equal($"{file.Length}|Watch {{this}}", app.Fakes.Sent.Single(s => s.Network == "facebook-video" && s.Account == code + "-1").Text);
        Assert.StartsWith("https://www.facebook.com/vid", results["facebook"]["url"]!.ToString());

        var reel = app.Fakes.Sent.Single(s => s.Network == "instagram-video" && s.Account == code).Text.Split(' ');
        Assert.Equal("2500", reel[1]);
        var (status, _, raw) = await app.Send(Get, reel[0]); // Instagram fetches it without a token
        Assert.Equal((HttpStatusCode.OK, "video/mp4"), (status, raw.Content.Headers.ContentType!.MediaType));
        Assert.Equal(file, await raw.Content.ReadAsByteArrayAsync());

        Assert.Contains(app.Fakes.Sent, s => s.Network == "linkedin-video" && s.Account.EndsWith(code));
        Assert.Contains(app.Fakes.Sent, s => s.Network == "linkedin-parts" && s.Text == "part-0 part-1");
        Assert.Equal(file, app.Fakes.Uploaded.Where(x => x.Path.Contains("/v/")).OrderBy(x => x.Path).SelectMany(x => x.Bytes).ToArray());

        var google = app.Fakes.Sent.Single(s => s.Network == "google-media" && s.Text.StartsWith("Watch {this}")).Text;
        Assert.Contains("PHOTO", google);
        Assert.Contains(".jpg", google); // the cover
        Assert.Contains("video", results["x"]["message"]!.ToString());
        Assert.Contains("Upload the video", results["youtube"]["message"]!.ToString());
    }

    [Fact]
    public async Task A_player_can_ask_for_a_part()
    {
        var app = await App.Get();
        var user = await (await app.NewTenant()).Branded("u");
        var file = TestVideos.Mp4();
        var link = (await user.Post("/v1/videos", file))["url"]!.ToString();
        foreach (var (from, to) in new[] { (0, 1), (1048570, 1048590), (2_000_000, 4_500_000), (file.Length - 9, file.Length - 1) })
        {
            var (status, _, raw) = await app.Send(Get, link, null, ("Range", $"bytes={from}-{to}"));
            Assert.Equal((HttpStatusCode.PartialContent, $"bytes {from}-{to}/{file.Length}"), (status, raw.Content.Headers.ContentRange!.ToString()));
            Assert.Equal(file[from..(to + 1)], await raw.Content.ReadAsByteArrayAsync());
        }
        Assert.Equal(HttpStatusCode.Forbidden, (await app.Send(Get, link[..^1] + (link[^1] == '0' ? '1' : '0'))).Status);
        Assert.Equal(HttpStatusCode.NotFound, (await app.Send(Get, link.Replace(".mp4", ".jpg"))).Status);
    }

    [Fact]
    public async Task What_a_network_would_refuse_is_refused_here()
    {
        var app = await App.Get();
        var tenant = await app.NewTenant();
        var user = await tenant.Branded("u");
        async Task Refused(string word, byte[] file)
        {
            var (status, body, _) = await user.Send(Post, "/v1/videos", file);
            Assert.True(status == HttpStatusCode.BadRequest && body!["error"]!["message"]!.ToString().Contains(word), $"{word}: {status} {body}");
        }
        await Refused("fragments", TestVideos.Mp4(fragments: true, size: 100));
        await Refused("fragments", TestVideos.Mp4(indexLast: true, size: 100));
        await Refused("H.264", TestVideos.Mp4(codec: "vp09", size: 100));
        await Refused("AAC", TestVideos.Mp4(sound: "Opus", size: 100));
        await Refused("last", TestVideos.Mp4(seconds: 2, size: 100));
        await Refused("last", TestVideos.Mp4(seconds: 700, size: 100));
        await Refused("pixels", TestVideos.Mp4(w: 100, size: 100));
        await Refused("MP4", TestPictures.Png(60, 60));
        await Refused("MP4", []);
        // Cut off or damaged anywhere: always an answer, never a crash.
        var good = TestVideos.Mp4(size: 100);
        for (var i = 0; i < good.Length; i += 23) await Refused("", [.. good[..i]]);

        var video = await Upload(user);
        await user.Fails(400, "invalid_request", Post, "/v1/posts", new { caption = "x", videoMediaId = video }); // no cover
        await user.Fails(404, "not_found", Post, "/v1/posts", new { caption = "x", design = TestPictures.Design(picture: $"media:{video}") }); // not a picture
        var picture = (int)(await user.Post("/v1/media", TestPictures.Png(60, 60)))["id"]!;
        await user.Fails(404, "not_found", Post, "/v1/posts", new { caption = "x", design = TestPictures.Design(), videoMediaId = picture });
        await (await tenant.Branded("other")).Fails(404, "not_found", Post, "/v1/posts", new { caption = "x", design = TestPictures.Design(), videoMediaId = video }); // someone else's
        Assert.Equal(1, (int)(await user.Get("/v1/media"))["total"]!); // a video is not listed among the pictures
    }

    [Fact]
    public async Task A_video_goes_with_its_last_post_and_old_ones_are_cleaned_up()
    {
        var app = await App.Get();
        var tenant = await app.NewTenant();
        var user = await tenant.Branded("u");
        async Task<int> Stored(params int[] ids) => await app.Value<int>(System.Runtime.CompilerServices.FormattableStringFactory.Create($"SELECT COUNT(*) AS Value FROM MediaContent WHERE MediaId IN ({string.Join(',', ids)})"));
        async Task<string> Draft(int video) => (await user.Post("/v1/posts", new { caption = "x", design = TestPictures.Design(), videoMediaId = video }))["id"]!.ToString();
        var small = TestVideos.Mp4(size: 2000);
        int shared = await Upload(user, small), next = await Upload(user, small), left = await Upload(user, small), old = await Upload(user, small), fresh = await Upload(user, small);
        string one = await Draft(shared), two = await Draft(shared), gone = await Draft(old);
        await user.Fails(409, "conflict", Delete, $"/v1/media/{shared}");
        await user.Ok(Put, $"/v1/posts/{one}", new { caption = "x", design = TestPictures.Design(), videoMediaId = next });
        Assert.Equal(1, await Stored(shared)); // the other post still has it
        await user.Ok(Delete, $"/v1/posts/{two}");
        Assert.Equal(0, await Stored(shared));

        await app.Sql($"UPDATE Media SET CreatedAt = DATEADD(day, -3, SYSUTCDATETIME()) WHERE Id IN ({next}, {left}, {old})");
        await app.Sql($"UPDATE Posts SET Status = 'Published', PublishedAt = DATEADD(day, -31, SYSUTCDATETIME()) WHERE Id = {int.Parse(gone)}");
        var services = app.Factory.Services;
        await new Cleaner(services.GetRequiredService<IServiceScopeFactory>(), services.GetRequiredService<Settings>(), NullLogger<Cleaner>.Instance).Run();
        Assert.Equal(0, await Stored(left, old));
        Assert.Equal(2, await Stored(next, fresh));
        var kept = await user.Get($"/v1/posts/{gone}");
        Assert.Null(kept["video"]);
        Assert.NotNull(kept["imageUrl"]);
        Assert.Equal(HttpStatusCode.NoContent, (await tenant.Server(Delete, "/v1/users/u")).Status);
        Assert.Equal(0, await Stored(next, fresh));
    }
}
