using System.Net;
using System.Net.Http.Headers;
using System.Security.Cryptography;
using System.Text;
using System.Text.Json;
using System.Text.Json.Nodes;
using System.Text.RegularExpressions;
using Marketplace.Api.Videos;

namespace Marketplace.Api.Social;

/// <param name="NeedsReconnect">The login no longer works; the person must sign in again.</param>
/// <param name="NoAnswer">Nothing came back, so the network may or may not have acted.</param>
public sealed class NetworkException(string message, bool needsReconnect = false, bool noAnswer = false) : Exception(message)
{
    public bool NeedsReconnect { get; } = needsReconnect;
    public bool NoAnswer { get; } = noAnswer;
}

public sealed class Secret
{
    public string Token { get; set; } = "";
    public string? Refresh { get; set; }
    public DateTime? ExpiresAt { get; set; }
}

/// <summary>A Page, profile or location one login can post to.</summary>
public sealed class Place
{
    public string Id { get; set; } = "";
    public string Name { get; set; } = "";
    public string Detail { get; set; } = "";
    public string AvatarUrl { get; set; } = "";
    public bool CanPost { get; set; } = true;
    public Secret Secret { get; set; } = new();
}

/// <param name="Film">The video, if the post is one. The picture is then its cover, for the networks that take no video.</param>
public sealed record Outgoing(string Caption, byte[]? Image, string ImageUrl, Film? Film = null);
/// <param name="Open">Opens the file from its beginning. A network that fetches it itself gets <paramref name="Url"/>.</param>
public sealed record Film(Func<Task<StoredVideo?>> Open, string Url, int? CoverAtMs)
{
    public async Task<StoredVideo> Read() => await Open() ?? throw new NetworkException("The video of this post was deleted.");
}
public sealed record Sent(string ExternalId, string Url);
public sealed record NetworkPost(string Id, string Text, string ImageUrl, string Url, DateTime? At, int? Likes, int? Comments);
public sealed record Review(string Id, string Author, int Stars, string Text, DateTime? At, string Reply);
public sealed record Activity(List<NetworkPost> Posts, List<Review>? Reviews = null, double? Rating = null, int? RatingCount = null);

/// <summary>Each network's own official API; none of these charge per call. X and YouTube community posts are published by
/// hand: X charges for every call, and YouTube has no API for community posts.</summary>
public sealed partial class Networks(HttpClient http, Settings settings)
{
    public static readonly string[] All = ["facebook", "instagram", "linkedin", "google_business", "x", "youtube"];
    public static string Label(string n) => n switch { "facebook" => "Facebook", "instagram" => "Instagram", "linkedin" => "LinkedIn", "google_business" => "Google Business Profile", "x" => "X", "youtube" => "YouTube", _ => n };
    /// <summary>Only X allows less than the longest caption we store.</summary>
    public static int CaptionLimit(string n) => n == "x" ? 280 : Limits.Caption;
    public static bool ByHand(string n) => n is "x" or "youtube";
    public static bool NeedsPublicImage(string n) => n is "instagram" or "google_business";
    /// <summary>Google's posts only take photos through its API, so they show the cover.</summary>
    public static bool TakesVideo(string n) => n is "facebook" or "instagram" or "linkedin";
    public static (string Message, string Url) HandSteps(string n, string caption, bool video) => n == "x"
        ? ($"Open X with your post ready, then press Post. Add the {(video ? "video" : "picture")} there.", $"https://x.com/intent/tweet?text={Uri.EscapeDataString(caption)}")
        : (video ? "Upload the video on YouTube, with the caption as its description." : "Copy the caption and post it in your YouTube community tab.", "");

    readonly SocialSettings s = settings.Social;
    const string Graph = "https://graph.facebook.com/v27.0", GraphVideo = "https://graph-video.facebook.com/v27.0", InstagramGraph = "https://graph.instagram.com/v27.0", LinkedIn = "https://api.linkedin.com", Gbp = "https://mybusiness.googleapis.com/v4";

    public bool Ready(string n) => n switch
    {
        "facebook" => s.MetaAppId != "" && s.MetaAppSecret != "", "instagram" => s.InstagramAppId != "" && s.InstagramAppSecret != "",
        "linkedin" => s.LinkedInClientId != "" && s.LinkedInClientSecret != "", "google_business" => s.GoogleClientId != "" && s.GoogleClientSecret != "", _ => ByHand(n)
    };

    bool Scope(string name) => s.LinkedInScopes.Split(' ').Contains(name);
    public bool CanRead(string n, Place p) => n != "linkedin" || (p.Id.StartsWith("urn:li:organization:") && Scope("r_organization_social"));
    string Back(string n) => $"{settings.PublicUrl.TrimEnd('/')}/oauth/{n}/callback";

    /* ---------- calls ---------- */

    string Link(string address, params (string, string)[] query)
    {
        if (s.FakeBase != "") address = s.FakeBase.TrimEnd('/') + "/" + address["https://".Length..];
        if (query.Length == 0) return address;
        return address + (address.Contains('?') ? "&" : "?") + string.Join('&', query.Select(q => $"{Uri.EscapeDataString(q.Item1)}={Uri.EscapeDataString(q.Item2)}"));
    }

    async Task<(JsonNode Data, HttpResponseHeaders Headers)> Call(string network, HttpMethod method, string address, string? token = null, HttpContent? body = null, (string, string)[]? query = null, bool linkedIn = false, bool large = false)
    {
        using var request = new HttpRequestMessage(method, Link(address, query ?? [])) { Content = body };
        if (token is not null) request.Headers.Authorization = new("Bearer", token);
        if (linkedIn) { request.Headers.Add("Linkedin-Version", s.LinkedInVersion); request.Headers.Add("X-Restli-Protocol-Version", "2.0.0"); }
        HttpResponseMessage response;
        string text;
        // Sending a video takes minutes; anything else that takes this long is not going to be answered.
        using var patience = new CancellationTokenSource(large ? TimeSpan.FromMinutes(5) : TimeSpan.FromSeconds(30));
        try { response = await http.SendAsync(request, patience.Token); text = await response.Content.ReadAsStringAsync(patience.Token); }
        catch (Exception e) when (e is HttpRequestException or TaskCanceledException or IOException) { throw new NetworkException($"{Label(network)} did not answer.", noAnswer: true); }
        JsonNode? data = null;
        try { data = text == "" ? null : JsonNode.Parse(text); } catch (JsonException) { }
        if (response.IsSuccessStatusCode && (data as JsonObject)?["error"] is null) return (data ?? new JsonObject(), response.Headers);
        var error = (data as JsonObject)?["error"];
        var details = error as JsonObject;
        var message = details?["error_user_msg"] ?? details?["message"] ?? (data as JsonObject)?["error_description"] ?? (data as JsonObject)?["error_message"] ?? (data as JsonObject)?["message"];
        throw new NetworkException(Text.Cut(message?.ToString() ?? $"{Label(network)} answered with an error ({(int)response.StatusCode}).", 400),
            needsReconnect: response.StatusCode == HttpStatusCode.Unauthorized || details?["code"]?.ToString() == "190" || error?.ToString() == "invalid_grant");
    }

    static FormUrlEncodedContent Form(params (string, string)[] fields) => new(fields.Select(f => KeyValuePair.Create(f.Item1, f.Item2)));
    static string S(JsonNode? n) => n?.ToString() ?? "";
    static int? I(JsonNode? n) => int.TryParse(n?.ToString(), out var i) ? i : null;
    static DateTime? At(JsonNode? n) => DateTimeOffset.TryParse(n?.ToString(), out var d) ? d.UtcDateTime : null;
    static IEnumerable<JsonNode> Items(JsonNode? n) => (n as JsonArray)?.OfType<JsonNode>() ?? [];
    static DateTime In(JsonNode? seconds) => DateTime.UtcNow.AddSeconds(I(seconds) ?? 3600);

    // Meta also wants a proof that the token is used by its own app.
    async Task<JsonNode> Meta(string network, HttpMethod method, string path, string? token, MultipartFormDataContent? form = null, params (string, string)[] fields)
    {
        var all = fields.ToList();
        if (token is not null)
        {
            all.Add(("access_token", token));
            if (network == "facebook") all.Add(("appsecret_proof", Convert.ToHexStringLower(HMACSHA256.HashData(Encoding.UTF8.GetBytes(s.MetaAppSecret), Encoding.UTF8.GetBytes(token)))));
        }
        var film = path.EndsWith("/videos");
        var url = (network != "facebook" ? InstagramGraph : film ? GraphVideo : Graph) + path;
        if (method == HttpMethod.Get) return (await Call(network, method, url, query: [.. all])).Data;
        if (form is not null) foreach (var (k, v) in all) form.Add(new StringContent(v), k);
        return (await Call(network, method, url, body: (HttpContent?)form ?? Form([.. all]), large: film)).Data;
    }

    /* ---------- signing in ---------- */

    public string LoginUrl(string network, string state) => network switch
    {
        "facebook" => Link("https://www.facebook.com/v27.0/dialog/oauth", ("client_id", s.MetaAppId), ("redirect_uri", Back(network)), ("state", state), ("response_type", "code"),
            s.MetaConfigId != "" ? ("config_id", s.MetaConfigId) : ("scope", "pages_show_list,pages_manage_posts,pages_read_engagement")),
        "instagram" => Link("https://www.instagram.com/oauth/authorize", ("client_id", s.InstagramAppId), ("redirect_uri", Back(network)), ("state", state), ("response_type", "code"), ("scope", "instagram_business_basic,instagram_business_content_publish")),
        "linkedin" => Link("https://www.linkedin.com/oauth/v2/authorization", ("client_id", s.LinkedInClientId), ("redirect_uri", Back(network)), ("state", state), ("response_type", "code"), ("scope", s.LinkedInScopes)),
        // offline + consent: Google then gives a login that lasts, so the person signs in only once.
        "google_business" => Link("https://accounts.google.com/o/oauth2/v2/auth", ("client_id", s.GoogleClientId), ("redirect_uri", Back(network)), ("state", state), ("response_type", "code"),
            ("access_type", "offline"), ("prompt", "consent"), ("scope", "https://www.googleapis.com/auth/business.manage")),
        _ => throw ApiException.NotFound("That network")
    };

    public static string NothingFound(string n) => n switch
    {
        "facebook" => "No Facebook Page was found. Sign in with the profile that manages the Page, and tick the Page when Facebook asks.",
        "instagram" => "No Instagram Business or Creator account was found.", "google_business" => "No Google Business Profile was found. Sign in with the Google account that manages your listing.",
        _ => $"No {Label(n)} profile or Page was found that you can post to."
    };

    public Task<List<Place>> SignIn(string network, string code) => network switch
    {
        "facebook" => SignInFacebook(code), "instagram" => SignInInstagram(code), "linkedin" => SignInLinkedIn(code), "google_business" => SignInGoogle(code), _ => throw ApiException.NotFound("That network")
    };

    async Task<List<Place>> SignInFacebook(string code)
    {
        var app = new[] { ("client_id", s.MetaAppId), ("client_secret", s.MetaAppSecret) };
        var token = S((await Meta("facebook", HttpMethod.Get, "/oauth/access_token", null, null, [.. app, ("redirect_uri", Back("facebook")), ("code", code)]))["access_token"]);
        token = S((await Meta("facebook", HttpMethod.Get, "/oauth/access_token", null, null, [.. app, ("grant_type", "fb_exchange_token"), ("fb_exchange_token", token)]))["access_token"]);
        var places = new List<Place>();
        var after = "";
        for (var i = 0; i < 6; i++)
        {
            var page = await Meta("facebook", HttpMethod.Get, "/me/accounts", token, null, [("fields", "id,name,access_token,tasks"), ("limit", "100"), .. after == "" ? Array.Empty<(string, string)>() : [("after", after)]]);
            foreach (var p in Items(page["data"]))
            {
                var tasks = Items(p["tasks"]).Select(S).ToList();
                var can = tasks.Count == 0 || tasks.Contains("CREATE_CONTENT");
                places.Add(new() { Id = S(p["id"]), Name = S(p["name"]), CanPost = can, Detail = can ? "" : "Your role cannot create posts here", Secret = new() { Token = S(p["access_token"]) } });
            }
            after = S(page["paging"]?["cursors"]?["after"]);
            if (page["paging"]?["next"] is null || after == "") break;
        }
        return places;
    }

    async Task<List<Place>> SignInInstagram(string code)
    {
        var (first, _) = await Call("instagram", HttpMethod.Post, "https://api.instagram.com/oauth/access_token",
            body: Form(("client_id", s.InstagramAppId), ("client_secret", s.InstagramAppSecret), ("grant_type", "authorization_code"), ("redirect_uri", Back("instagram")), ("code", code)));
        var brief = S((Items(first["data"]).FirstOrDefault() ?? first)["access_token"]);
        var (lasting, _) = await Call("instagram", HttpMethod.Get, "https://graph.instagram.com/access_token", query: [("grant_type", "ig_exchange_token"), ("client_secret", s.InstagramAppSecret), ("access_token", brief)]);
        var token = S(lasting["access_token"]);
        var answer = await Meta("instagram", HttpMethod.Get, "/me", token, null, ("fields", "user_id,username,name,profile_picture_url"));
        var me = Items(answer["data"]).FirstOrDefault() ?? answer;
        return [new() { Id = S(me["user_id"]), Name = "@" + S(me["username"]), Detail = S(me["name"]), AvatarUrl = S(me["profile_picture_url"]), Secret = new() { Token = token, ExpiresAt = In(lasting["expires_in"]) } }];
    }

    async Task<List<Place>> SignInLinkedIn(string code)
    {
        var (data, _) = await Call("linkedin", HttpMethod.Post, "https://www.linkedin.com/oauth/v2/accessToken",
            body: Form(("grant_type", "authorization_code"), ("code", code), ("client_id", s.LinkedInClientId), ("client_secret", s.LinkedInClientSecret), ("redirect_uri", Back("linkedin"))));
        var secret = new Secret { Token = S(data["access_token"]), ExpiresAt = In(data["expires_in"]) };
        var places = new List<Place>();
        if (Scope("openid"))
        {
            var (me, _) = await Call("linkedin", HttpMethod.Get, $"{LinkedIn}/v2/userinfo", secret.Token);
            places.Add(new() { Id = "urn:li:person:" + S(me["sub"]), Name = S(me["name"]), Detail = "Personal profile", AvatarUrl = S(me["picture"]), Secret = secret });
        }
        // Company Pages need LinkedIn's Community Management approval; add its scopes to the settings once approved.
        if (Scope("w_organization_social"))
        {
            var (roles, _) = await Call("linkedin", HttpMethod.Get, $"{LinkedIn}/rest/organizationAcls", secret.Token, query: [("q", "roleAssignee"), ("role", "ADMINISTRATOR"), ("state", "APPROVED"), ("count", "50")], linkedIn: true);
            foreach (var role in Items(roles["elements"]))
            {
                var urn = S(role["organization"] ?? role["organizationTarget"]);
                var (org, _) = await Call("linkedin", HttpMethod.Get, $"{LinkedIn}/rest/organizations/{urn.Split(':')[^1]}", secret.Token, linkedIn: true);
                places.Add(new() { Id = urn, Name = S(org["localizedName"]), Detail = "Company Page", Secret = secret });
            }
        }
        return places;
    }

    async Task<Secret> GoogleToken(string? refresh, params (string, string)[] fields)
    {
        var (data, _) = await Call("google_business", HttpMethod.Post, "https://oauth2.googleapis.com/token", body: Form([("client_id", s.GoogleClientId), ("client_secret", s.GoogleClientSecret), .. fields]));
        return new() { Token = S(data["access_token"]), Refresh = data["refresh_token"]?.ToString() ?? refresh, ExpiresAt = In(data["expires_in"]) };
    }

    async Task<List<Place>> SignInGoogle(string code)
    {
        var secret = await GoogleToken(null, ("grant_type", "authorization_code"), ("code", code), ("redirect_uri", Back("google_business")));
        var (accounts, _) = await Call("google_business", HttpMethod.Get, "https://mybusinessaccountmanagement.googleapis.com/v1/accounts", secret.Token);
        var places = new List<Place>();
        foreach (var account in Items(accounts["accounts"]))
        {
            var page = "";
            do
            {
                var (found, _) = await Call("google_business", HttpMethod.Get, $"https://mybusinessbusinessinformation.googleapis.com/v1/{S(account["name"])}/locations", secret.Token,
                    query: [("readMask", "name,title,storefrontAddress"), ("pageSize", "100"), .. page == "" ? Array.Empty<(string, string)>() : [("pageToken", page)]]);
                foreach (var l in Items(found["locations"]))
                    places.Add(new() { Id = $"{S(account["name"])}/{S(l["name"])}", Name = S(l["title"]), Detail = string.Join(", ", Items(l["storefrontAddress"]?["addressLines"]).Select(S).Append(S(l["storefrontAddress"]?["locality"])).Where(x => x != "")), Secret = secret });
                page = S(found["nextPageToken"]);
            } while (page != "" && places.Count < 500);
        }
        return places;
    }

    /// <summary>A fresh login when the current one is about to run out, or null if it is still good.</summary>
    public async Task<Secret?> Renew(string network, Secret secret)
    {
        if (network == "google_business" && secret.ExpiresAt < DateTime.UtcNow.AddMinutes(2)) return await GoogleToken(secret.Refresh, ("grant_type", "refresh_token"), ("refresh_token", secret.Refresh ?? ""));
        if (network != "instagram" || secret.ExpiresAt > DateTime.UtcNow.AddDays(30)) return null;
        var (data, _) = await Call("instagram", HttpMethod.Get, "https://graph.instagram.com/refresh_access_token", query: [("grant_type", "ig_refresh_token"), ("access_token", secret.Token)]);
        return new() { Token = S(data["access_token"]), ExpiresAt = In(data["expires_in"]) };
    }

    /// <summary>Tells the network to end the login, where it offers that.</summary>
    public async Task Forget(string network, Secret secret)
    {
        if (network == "google_business") await Call(network, HttpMethod.Post, "https://oauth2.googleapis.com/revoke", body: Form(("token", secret.Refresh ?? secret.Token)));
    }

    /* ---------- posting ---------- */

    [GeneratedRegex(@"[\\|{}@\[\]()<>*_~]")] private static partial Regex LinkedInCommands();
    [GeneratedRegex(@"#(?![\p{L}\p{N}])")] private static partial Regex LoneHash();

    public async Task<Sent> Publish(string network, Place place, Outgoing post)
    {
        var token = place.Secret.Token;
        switch (network)
        {
            case "facebook":
                if (post.Film is not null)
                {
                    using var file = await post.Film.Read();
                    var film = new StreamContent(file);
                    film.Headers.ContentType = new("video/mp4");
                    var video = S((await Meta(network, HttpMethod.Post, $"/{place.Id}/videos", token, new MultipartFormDataContent { { film, "source", "post.mp4" } }, ("description", post.Caption)))["id"]);
                    // The Page lists it under the id of its post, which is another one. It is live even if that cannot be read.
                    try { return new(S((await Meta(network, HttpMethod.Get, $"/{video}", token, null, ("fields", "post_id")))["post_id"]) is { Length: > 0 } inFeed ? inFeed.Contains('_') ? inFeed : $"{place.Id}_{inFeed}" : video, $"https://www.facebook.com/{video}"); }
                    catch (NetworkException) { return new(video, $"https://www.facebook.com/{video}"); }
                }
                JsonNode sent;
                if (post.Image is null) sent = await Meta(network, HttpMethod.Post, $"/{place.Id}/feed", token, null, ("message", post.Caption));
                else
                {
                    var picture = new ByteArrayContent(post.Image);
                    picture.Headers.ContentType = new("image/jpeg");
                    sent = await Meta(network, HttpMethod.Post, $"/{place.Id}/photos", token, new MultipartFormDataContent { { picture, "source", "post.jpg" } }, ("caption", post.Caption));
                }
                var id = S(sent["post_id"] ?? sent["id"]);
                return new(id, $"https://www.facebook.com/{id}");

            case "instagram":
                var container = S((await Meta(network, HttpMethod.Post, $"/{place.Id}/media", token, null, post.Film is null ? [("image_url", post.ImageUrl), ("caption", post.Caption)]
                    : [("media_type", "REELS"), ("video_url", post.Film.Url), ("caption", post.Caption), ("share_to_feed", "true"), ("thumb_offset", $"{post.Film.CoverAtMs ?? 0}")]))["id"]);
                var status = "";
                var thing = post.Film is null ? "picture" : "video";
                for (var i = 0; i < (post.Film is null ? 10 : 30) && status is not ("FINISHED" or "PUBLISHED"); i++)
                {
                    if (i > 0) await Task.Delay(s.InstagramPollMs * (post.Film is null ? 1 : 3)); // a video may take up to five minutes
                    status = S((await Meta(network, HttpMethod.Get, $"/{container}", token, null, ("fields", "status_code")))["status_code"]);
                    if (status is "ERROR" or "EXPIRED") throw new NetworkException($"Instagram could not process the {thing}.");
                }
                if (status is not ("FINISHED" or "PUBLISHED")) throw new NetworkException($"Instagram took too long to process the {thing}. Try again.");
                var live = S((await Meta(network, HttpMethod.Post, $"/{place.Id}/media_publish", token, null, ("creation_id", container)))["id"]);
                try { return new(live, S((await Meta(network, HttpMethod.Get, $"/{live}", token, null, ("fields", "permalink")))["permalink"])); }
                catch (NetworkException) { return new(live, ""); } // it is live even if its link cannot be read

            case "linkedin":
                var body = new JsonObject
                {
                    ["author"] = place.Id, ["commentary"] = LoneHash().Replace(LinkedInCommands().Replace(post.Caption, @"\$0"), @"\#"), ["visibility"] = "PUBLIC", ["lifecycleState"] = "PUBLISHED", ["isReshareDisabledByAuthor"] = false,
                    ["distribution"] = new JsonObject { ["feedDistribution"] = "MAIN_FEED", ["targetEntities"] = new JsonArray(), ["thirdPartyDistributionChannels"] = new JsonArray() }
                };
                if (post.Film is not null) body["content"] = new JsonObject { ["media"] = new JsonObject { ["id"] = await LinkedInVideo(place.Id, token, post.Film) } };
                else if (post.Image is not null)
                {
                    var (start, _) = await Call(network, HttpMethod.Post, $"{LinkedIn}/rest/images", token, JsonContent.Create(new { initializeUploadRequest = new { owner = place.Id } }), [("action", "initializeUpload")], true);
                    var bytes = new ByteArrayContent(post.Image);
                    bytes.Headers.ContentType = new("image/jpeg");
                    await Call(network, HttpMethod.Put, S(start["value"]?["uploadUrl"]), token, bytes);
                    body["content"] = new JsonObject { ["media"] = new JsonObject { ["id"] = S(start["value"]?["image"]) } };
                }
                var (_, headers) = await Call(network, HttpMethod.Post, $"{LinkedIn}/rest/posts", token, JsonContent.Create(body), linkedIn: true);
                var urn = headers.TryGetValues("x-restli-id", out var values) ? values.First() : "";
                return new(urn, urn == "" ? "" : $"https://www.linkedin.com/feed/update/{urn}");

            case "google_business":
                object[] media = post.ImageUrl == "" ? [] : [new { mediaFormat = "PHOTO", sourceUrl = post.ImageUrl }];
                var (made, _) = await Call(network, HttpMethod.Post, $"{Gbp}/{place.Id}/localPosts", token, JsonContent.Create(new { languageCode = "en", summary = post.Caption, topicType = "STANDARD", media }));
                return new(S(made["name"]), S(made["searchUrl"]));
        }
        throw ApiException.NotFound("That network");
    }

    // LinkedIn says which bytes go to which address, and a post can only use the video once it has been processed.
    async Task<string> LinkedInVideo(string owner, string token, Film film)
    {
        const string network = "linkedin";
        using var file = await film.Read();
        var (start, _) = await Call(network, HttpMethod.Post, $"{LinkedIn}/rest/videos", token, JsonContent.Create(new { initializeUploadRequest = new { owner, fileSizeBytes = file.Length, uploadCaptions = false, uploadThumbnail = false } }), [("action", "initializeUpload")], true);
        var video = S(start["value"]?["video"]);
        var parts = new List<string>();
        foreach (var part in Items(start["value"]?["uploadInstructions"]))
        {
            if (!long.TryParse(S(part["firstByte"]), out var first) || !long.TryParse(S(part["lastByte"]), out var last) || first < 0 || last < first || last >= file.Length || last - first >= 32 * 1024 * 1024) throw new NetworkException("LinkedIn asked for the video in a way we do not know.");
            var bytes = new byte[last - first + 1];
            file.Position = first;
            await file.ReadExactlyAsync(bytes);
            var piece = new ByteArrayContent(bytes);
            piece.Headers.ContentType = new("application/octet-stream");
            var (_, answer) = await Call(network, HttpMethod.Put, S(part["uploadUrl"]), body: piece, large: true); // the address itself is the permission
            parts.Add(answer.NonValidated.TryGetValues("ETag", out var tag) ? tag.ToString().Trim('"') : "");
        }
        await Call(network, HttpMethod.Post, $"{LinkedIn}/rest/videos", token, JsonContent.Create(new { finalizeUploadRequest = new { video, uploadToken = S(start["value"]?["uploadToken"]), uploadedPartIds = parts } }), [("action", "finalizeUpload")], true);
        for (var i = 0; i < 60; i++)
        {
            if (i > 0) await Task.Delay(s.LinkedInPollMs);
            var status = S((await Call(network, HttpMethod.Get, $"{LinkedIn}/rest/videos/{Uri.EscapeDataString(video)}", token, linkedIn: true)).Data["status"]);
            if (status == "AVAILABLE") return video;
            if (status == "PROCESSING_FAILED") throw new NetworkException("LinkedIn could not process the video.");
        }
        throw new NetworkException("LinkedIn took too long to process the video. Try again.");
    }

    /* ---------- reading ---------- */

    [GeneratedRegex(@"\{hashtag\|\\?#\|([^}]*)\}")] private static partial Regex LinkedInHashtag();
    [GeneratedRegex(@"\\(.)")] private static partial Regex Escaped();

    public async Task<Activity> Read(string network, Place place)
    {
        var token = place.Secret.Token;
        switch (network)
        {
            case "facebook":
                var feed = await Meta(network, HttpMethod.Get, $"/{place.Id}/feed", token, null, ("limit", "50"), ("fields", "id,message,created_time,permalink_url,full_picture,reactions.summary(true).limit(0),comments.summary(true).limit(0)"));
                return new(Items(feed["data"]).Select(p => new NetworkPost(S(p["id"]), S(p["message"]), S(p["full_picture"]), S(p["permalink_url"]), At(p["created_time"]), I(p["reactions"]?["summary"]?["total_count"]), I(p["comments"]?["summary"]?["total_count"]))).ToList());
            case "instagram":
                var own = await Meta(network, HttpMethod.Get, $"/{place.Id}/media", token, null, ("limit", "50"), ("fields", "id,caption,media_type,media_url,thumbnail_url,permalink,timestamp,like_count,comments_count"));
                return new(Items(own["data"]).Select(p => new NetworkPost(S(p["id"]), S(p["caption"]), p["thumbnail_url"] is not null ? S(p["thumbnail_url"]) : S(p["media_type"]) == "VIDEO" ? "" : S(p["media_url"]), S(p["permalink"]), At(p["timestamp"]), I(p["like_count"]), I(p["comments_count"]))).ToList());
            case "linkedin":
                var (posts, _) = await Call(network, HttpMethod.Get, $"{LinkedIn}/rest/posts", token, query: [("q", "author"), ("author", place.Id), ("count", "50"), ("sortBy", "LAST_MODIFIED")], linkedIn: true);
                return new(Items(posts["elements"]).Select(p => new NetworkPost(S(p["id"]), Escaped().Replace(LinkedInHashtag().Replace(S(p["commentary"]), "#$1"), "$1"), "", $"https://www.linkedin.com/feed/update/{S(p["id"])}",
                    long.TryParse(S(p["publishedAt"] ?? p["createdAt"]), out var ms) ? DateTimeOffset.FromUnixTimeMilliseconds(ms).UtcDateTime : null, null, null)).ToList());
            case "google_business":
                var (local, _) = await Call(network, HttpMethod.Get, $"{Gbp}/{place.Id}/localPosts", token, query: [("pageSize", "50")]);
                var (reviews, _) = await Call(network, HttpMethod.Get, $"{Gbp}/{place.Id}/reviews", token, query: [("pageSize", "20")]);
                return new(Items(local["localPosts"]).Select(p => new NetworkPost(S(p["name"]), S(p["summary"]), S(Items(p["media"]).FirstOrDefault()?["googleUrl"]), S(p["searchUrl"]), At(p["createTime"]), null, null)).ToList(),
                    Items(reviews["reviews"]).Select(r => new Review(S(r["name"]), r["reviewer"]?["displayName"]?.ToString() ?? "A Google user", Array.IndexOf(["", "ONE", "TWO", "THREE", "FOUR", "FIVE"], S(r["starRating"])), S(r["comment"]), At(r["createTime"]), S(r["reviewReply"]?["comment"]))).ToList(),
                    double.TryParse(S(reviews["averageRating"]), System.Globalization.CultureInfo.InvariantCulture, out var average) ? average : null, I(reviews["totalReviewCount"]));
        }
        throw ApiException.NotFound("That network");
    }
}
