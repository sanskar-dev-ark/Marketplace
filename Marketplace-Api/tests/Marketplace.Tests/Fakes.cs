using System.Collections.Concurrent;
using System.Text.Json;
using System.Text.Json.Nodes;
using Microsoft.AspNetCore.Builder;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Http;
using Microsoft.Extensions.Logging;

namespace Marketplace.Tests;

/// <summary>Stands in for OpenAI, the social networks and a client app's profile API. Remembers what it was asked.</summary>
public sealed class Fakes
{
    public string Url { get; private set; } = "";
    public ConcurrentQueue<(string Name, JsonNode Context, string Raw)> Asked { get; } = new();
    public ConcurrentQueue<(string Network, string Account, string Text)> Sent { get; } = new();
    public ConcurrentQueue<string> Revoked { get; } = new();
    /// <summary>Facebook Page id to how it should behave: "fail", "expired", "hang-up".</summary>
    public ConcurrentDictionary<string, string> Mood { get; } = new();
    /// <summary>The parts of a video that went to LinkedIn.</summary>
    public ConcurrentQueue<(string Path, byte[] Bytes)> Uploaded { get; } = new();
    int counter, looks;
    static string Host(string path) => path.Split('/', StringSplitOptions.RemoveEmptyEntries).FirstOrDefault() ?? "";

    public static async Task<Fakes> Start()
    {
        var fakes = new Fakes();
        var builder = WebApplication.CreateSlimBuilder();
        builder.Logging.ClearProviders();
        builder.WebHost.UseUrls("http://127.0.0.1:0").ConfigureKestrel(k => k.Limits.MaxRequestBodySize = null);
        var app = builder.Build();
        app.Run(fakes.Answer);
        await app.StartAsync();
        fakes.Url = app.Urls.First();
        return fakes;
    }

    async Task Answer(HttpContext http)
    {
        var path = http.Request.Path.Value!;
        var body = "";
        string Field(string n) => http.Request.HasFormContentType ? http.Request.Form[n].ToString() : http.Request.Query[n].ToString();
        if (Host(path) == "upload.linkedin.test" && http.Request.Method == "PUT") { var got = new MemoryStream(); await http.Request.Body.CopyToAsync(got); Uploaded.Enqueue((path, got.ToArray())); http.Response.Headers.ETag = $"\"part-{path[^1]}\""; return; }
        if (!http.Request.HasFormContentType) body = await new StreamReader(http.Request.Body).ReadToEndAsync();
        var token = Field("access_token") is { Length: > 0 } t ? t : http.Request.Headers.Authorization.ToString().Replace("Bearer ", "");
        Task Json(object value, int status = 200) { http.Response.StatusCode = status; return http.Response.WriteAsJsonAsync(value); }
        var id = Interlocked.Increment(ref counter);
        var parts = path.Split('/', StringSplitOptions.RemoveEmptyEntries);

        if (path == "/openai/responses") { await Json(new { status = "completed", output = new[] { new { type = "message", content = new[] { Think(JsonNode.Parse(body)!, body) } } } }); return; }
        if (path == "/openai/images/generations") { Asked.Enqueue(("picture", JsonNode.Parse(body)!, body)); await Json(new { data = new[] { new { b64_json = Convert.ToBase64String(TestPictures.Jpeg(1024, 1024)) } } }); return; }
        if (parts[0] == "profile")
        {
            if (http.Request.Headers["X-Internal"] != "profile-key") { await Json(new { }, 401); return; }
            await Json(new { data = new { clinicName = "Pulled " + Uri.UnescapeDataString(parts[1]), about = "We repair bicycles.", colour = "not a colour", logo = $"{Url}/logo.png" } });
            return;
        }
        if (path == "/logo.png") { http.Response.ContentType = "image/png"; await http.Response.Body.WriteAsync(TestPictures.Png(300, 200)); return; }

        // The sign-in code names the account, so each test has its own.
        switch (parts[0])
        {
            case "graph-video.facebook.com":
                if (Field("appsecret_proof") == "" || parts[3] != "videos" || http.Request.Form.Files["source"] is not { Length: > 1000 } film) { await Json(new { error = new { message = "no video" } }, 400); return; }
                Sent.Enqueue(("facebook-video", parts[2], $"{film.Length}|{Field("description")}"));
                await Json(new { id = $"vid{id}" });
                return;
            case "graph.facebook.com" when Field("fields") == "post_id": await Json(new { post_id = "feed-" + parts[2] }); return;
            case "graph.facebook.com":
                if (path.EndsWith("/oauth/access_token")) await Json(new { access_token = Field("fb_exchange_token") is { Length: > 0 } brief ? brief : "SECRET-" + Field("code") });
                else if (path.EndsWith("/me/accounts"))
                {
                    var code = token["SECRET-".Length..];
                    await Json(new { data = Enumerable.Range(1, code.StartsWith("two") ? 2 : 1).Select(n => new { id = $"{code}-{n}", name = $"Page {n}", access_token = $"SECRET-page-{code}-{n}", tasks = new[] { "CREATE_CONTENT" } }) });
                }
                else if (Field("appsecret_proof") == "") await Json(new { error = new { message = "no proof" } }, 400);
                else if (http.Request.Method == "GET") await Json(new { data = Sent.Where(s => s.Account == parts[2]).Select((s, n) => new { id = s.Text.Split('|')[0], message = s.Text, created_time = DateTime.UtcNow.ToString("O"), permalink_url = "https://facebook.test/x" }).Append(new { id = "old-" + parts[2], message = "Posted by hand", created_time = DateTime.UtcNow.AddDays(-2).ToString("O"), permalink_url = "https://facebook.test/old" }) });
                else switch (Mood.GetValueOrDefault(parts[2]))
                {
                    case "fail": await Json(new { error = new { message = "Page is restricted" } }, 400); break;
                    case "expired": await Json(new { error = new { code = 190, message = "Token expired" } }, 400); break;
                    case "hang-up": Sent.Enqueue(("facebook", parts[2], $"fb{id}")); http.Abort(); break;
                    default:
                        if (parts[3] == "photos" && http.Request.Form.Files["source"] is not { Length: > 1000 }) { await Json(new { error = new { message = "no picture" } }, 400); break; }
                        Sent.Enqueue(("facebook", parts[2], $"fb{id}|{Field("caption")}{Field("message")}"));
                        await Json(new { post_id = $"fb{id}" });
                        break;
                }
                return;
            case "api.instagram.com": await Json(new { access_token = "SECRET-short-" + Field("code"), user_id = 1 }); return;
            case "graph.instagram.com":
                if (path.EndsWith("access_token")) await Json(new { access_token = "SECRET-long-" + Field("access_token")["SECRET-short-".Length..], expires_in = 5184000 });
                else if (path.EndsWith("/me")) await Json(new { user_id = token.Split('-', 3)[2], username = "shop", name = "Shop" });
                else if (path.EndsWith("/media") && http.Request.Method == "POST") { if (Field("media_type") == "REELS") Sent.Enqueue(("instagram-video", parts[2], $"{Field("video_url")} {Field("thumb_offset")}")); else Sent.Enqueue(("instagram-picture", parts[2], Field("image_url"))); await Json(new { id = $"c{id}" }); }
                else if (path.EndsWith("/media_publish")) { Sent.Enqueue(("instagram", parts[2], $"ig{id}")); await Json(new { id = $"ig{id}" }); }
                else if (path.EndsWith("/media")) await Json(new { data = Array.Empty<object>() });
                else await Json(new { status_code = "FINISHED", permalink = "https://instagram.test/p/1" });
                return;
            case "www.linkedin.com": await Json(new { access_token = "SECRET-" + Field("code"), expires_in = 5184000 }); return;
            case "api.linkedin.com":
                if (path == "/api.linkedin.com/v2/userinfo") await Json(new { sub = token["SECRET-".Length..], name = "Asha" });
                else if (path == "/api.linkedin.com/rest/images") await Json(new { value = new { uploadUrl = "https://upload.linkedin.test/x", image = "urn:li:image:1" } });
                else if (path == "/api.linkedin.com/rest/videos")
                {
                    if (Field("action") == "initializeUpload")
                    {
                        var size = (long)JsonNode.Parse(body)!["initializeUploadRequest"]!["fileSizeBytes"]!;
                        const long part = 4194304;
                        await Json(new { value = new { video = "urn:li:video:1", uploadToken = "", uploadInstructions = Enumerable.Range(0, (int)((size + part - 1) / part)).Select(n => new { uploadUrl = $"https://upload.linkedin.test/v/{n}", firstByte = n * part, lastByte = Math.Min(size, (n + 1) * part) - 1 }) } });
                    }
                    else { Sent.Enqueue(("linkedin-parts", "", string.Join(' ', JsonNode.Parse(body)!["finalizeUploadRequest"]!["uploadedPartIds"]!.AsArray().Select(x => x!.ToString())))); await Json(new { }); }
                }
                else if (path.StartsWith("/api.linkedin.com/rest/videos/")) await Json(new { status = Interlocked.Increment(ref looks) % 2 == 1 ? "PROCESSING" : "AVAILABLE" });
                else { var post = JsonNode.Parse(body)!; if (post["content"]?["media"]?["id"]?.ToString() == "urn:li:video:1") Sent.Enqueue(("linkedin-video", post["author"]!.ToString(), "")); Sent.Enqueue(("linkedin", post["author"]!.ToString(), post["commentary"]!.ToString())); http.Response.Headers["x-restli-id"] = $"urn:li:share:{id}"; http.Response.StatusCode = 201; }
                return;
            case "upload.linkedin.test": return;
            case "oauth2.googleapis.com":
                if (path.EndsWith("/revoke")) { Revoked.Enqueue(Field("token")); await Json(new { }); }
                else await Json(new { access_token = "SECRET-g-" + (Field("code") is { Length: > 0 } c ? c : "renewed"), refresh_token = "SECRET-refresh-" + Field("code"), expires_in = Field("code") == "" ? 3600 : 60 });
                return;
            case "mybusinessaccountmanagement.googleapis.com": await Json(new { accounts = new[] { new { name = "accounts/1" } } }); return;
            case "mybusinessbusinessinformation.googleapis.com": await Json(new { locations = new[] { new { name = "locations/9", title = "Shop on Main Road" } } }); return;
            case "mybusiness.googleapis.com":
                if (path.EndsWith("/reviews")) await Json(new { averageRating = 4.6, totalReviewCount = 12, reviews = new[] { new { name = "r1", starRating = "FIVE", comment = "Great", reviewer = new { displayName = "Ravi" } } } });
                else if (http.Request.Method == "GET") await Json(new { localPosts = Array.Empty<object>() });
                else { var local = JsonNode.Parse(body)!; Sent.Enqueue(("google-media", token, local["summary"] + local["media"]!.ToJsonString())); Sent.Enqueue(("google_business", token, local["summary"]!.ToString())); await Json(new { name = $"accounts/1/locations/9/localPosts/{id}", searchUrl = "https://google.test/p" }); }
                return;
        }
        await Json(new { error = "unknown " + path }, 404);
    }

    static JsonObject Box(string type, string id, int y, int h, object more)
    {
        var o = JsonSerializer.SerializeToNode(more)!.AsObject();
        (o["type"], o["id"], o["x"], o["y"], o["w"], o["h"]) = (type, id, 64, y, 900, h);
        return o;
    }
    static JsonObject Design(string headline, bool picture, bool overlap = false) => new()
    {
        ["background"] = JsonSerializer.SerializeToNode(new { type = picture ? "picture" : "solid", color = "white", color2 = "secondary", angle = 0, scrim = picture ? 0.8 : 0 }),
        ["elements"] = new JsonArray(
            Box("shape", "s1", 0, 300, new { shape = "rect", color = "primaryLight", opacity = 1, radius = 0, shadow = false }),
            Box("text", "h", 300, 280, new { role = "headline", text = headline, color = "ink", fill = (string?)null, size = 90, weight = 700, align = "left", valign = "top", uppercase = false, radius = 0 }),
            Box("text", "d", overlap ? 320 : 620, 70, new { role = "detail", text = "9 AM to 1 PM", color = "muted", fill = (string?)null, size = 40, weight = 400, align = "left", valign = "top", uppercase = false, radius = 0 }),
            Box("brand", "b", 880, 120, new { align = "left", showLogo = true, showName = true }))
    };

    object Think(JsonNode request, string raw)
    {
        var name = request["text"]!["format"]!["name"]!.ToString();
        var input = request["input"]!.AsArray();
        var c = JsonNode.Parse(input[0]!["content"]!.ToString())!;
        Asked.Enqueue((name, c, raw));
        var brief = c["brief"]?.ToString() ?? c["topic"]?.ToString() ?? "";
        if (brief.Contains("REFUSE")) return new { type = "refusal", refusal = "no" };
        JsonNode answer = name switch
        {
            "designs" => new JsonObject { ["options"] = new JsonArray(Enumerable.Range(1, (int)c["count"]!).Select(n => (JsonNode)new JsonObject
                { ["name"] = $"Option {n}", ["description"] = "For tests", ["type"] = "Offer", ["design"] = Design($"Headline {n}", (bool)c["wantPicture"]!, brief.Contains("OVERLAP") && input.Count == 1), ["picturePrompt"] = null }).ToArray()) },
            "refined_design" => new JsonObject { ["design"] = Design("Refined", false), ["picturePrompt"] = null, ["summary"] = "Changed it." },
            // Loses a part the user chose and adds one they did not.
            "combined_design" => new JsonObject { ["design"] = Design("Combined", false), ["summary"] = "Fitted." },
            "template_suggestions" => new JsonObject { ["picks"] = new JsonArray(new JsonObject { ["id"] = c["templates"]![0]!["id"]!.ToString(), ["reason"] = "Suits it" }, new JsonObject { ["id"] = "made-up", ["reason"] = "?" }), ["tone"] = "Friendly" },
            "post_copy" => new JsonObject { ["texts"] = new JsonObject(c["fields"]!.AsObject().Select(f => KeyValuePair.Create(f.Key, (JsonNode?)$"New {f.Key}"))), ["caption"] = "A caption", ["shortCaption"] = "Short", ["hashtags"] = new JsonArray("#a"), ["missing"] = new JsonArray("date and time") },
            _ => throw new InvalidOperationException(name)
        };
        // Mistakes it does not correct when told.
        if (brief.Contains("TOOLONG")) foreach (var field in new[] { "caption", "shortCaption" }) answer[field] = string.Join(' ', Enumerable.Repeat("word", 150));
        if (brief.Contains("WRONGPICTURE")) answer["options"]![0]!["design"] = Design("Picture", true);
        if (brief.Contains("NOHEADLINE")) answer["options"]![0]!["design"]!["elements"]!.AsArray().RemoveAt(1);
        if (raw.Contains("NOBRAND")) answer["design"]!["elements"]!.AsArray().RemoveAt(3);
        return new { type = "output_text", text = answer.ToJsonString() };
    }
}
