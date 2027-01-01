using System.Security.Cryptography;

namespace Marketplace.Api;

/// <summary>Everything configurable. Secrets come from environment variables or appsettings.Local.json, never from Git.</summary>
public sealed class Settings
{
    /// <summary>https address this API is reached at. Social networks send people back to it and fetch pictures from it.</summary>
    public string PublicUrl { get; set; } = "";
    /// <summary>Opens /v1/owner/*. At least 32 characters.</summary>
    public string OwnerKey { get; set; } = "";
    /// <summary>Signs tokens and picture links. 32+ random bytes, base64.</summary>
    public string SigningKey { get; set; } = "";
    /// <summary>Encrypts social logins and client app keys at rest. Exactly 32 random bytes, base64. Losing it means everyone reconnects.</summary>
    public string EncryptionKey { get; set; } = "";
    public int TokenMinutes { get; set; } = 60;
    public int RequestsPerMinute { get; set; } = 120;
    public int AiRequestsPerMinute { get; set; } = 10;
    /// <summary>Lets the server call addresses inside its own network. For tests and local development only.</summary>
    public bool AllowPrivateAddresses { get; set; }
    /// <summary>Addresses of the reverse proxy in front of this server, separated by spaces. Only these are believed about who the visitor is.</summary>
    public string TrustedProxies { get; set; } = "";
    public bool RunScheduler { get; set; } = true;
    /// <summary>A picture this old that no post, brand kit, profile or template uses is deleted. 0 keeps everything.</summary>
    public int KeepUnusedPicturesDays { get; set; } = 90;
    /// <summary>A video is large, so this long after its post went out only the cover picture is kept. 0 keeps every video.</summary>
    public int KeepVideosDays { get; set; } = 30;
    /// <summary>How long the record of who did what is kept. 0 keeps everything.</summary>
    public int KeepAuditDays { get; set; } = 365;
    public OpenAiSettings OpenAi { get; set; } = new();
    public SocialSettings Social { get; set; } = new();

    public byte[] SigningBytes => Convert.FromBase64String(SigningKey);
    public byte[] EncryptionBytes => Convert.FromBase64String(EncryptionKey);

    /// <summary>Refuses to start with missing or weak secrets, or with a test switch left on.</summary>
    public void Check(bool production)
    {
        var problems = new List<string>();
        if (OwnerKey.Length < 32) problems.Add("Marketplace:OwnerKey must be at least 32 characters");
        if (Bytes(SigningKey) < 32) problems.Add("Marketplace:SigningKey must be at least 32 random bytes in base64");
        if (Bytes(EncryptionKey) != 32) problems.Add("Marketplace:EncryptionKey must be exactly 32 random bytes in base64");
        if (SigningKey == EncryptionKey && SigningKey != "") problems.Add("Marketplace:SigningKey and EncryptionKey must differ");
        if (production)
        {
            if (!PublicUrl.StartsWith("https://")) problems.Add("Marketplace:PublicUrl must be an https:// address");
            if (AllowPrivateAddresses) problems.Add("Marketplace:AllowPrivateAddresses must be off in production");
            if (Social.FakeBase != "") problems.Add("Marketplace:Social:FakeBase must be empty in production");
            if (!OpenAi.BaseUrl.StartsWith("https://")) problems.Add("Marketplace:OpenAi:BaseUrl must be an https:// address");
        }
        if (problems.Count > 0) throw new InvalidOperationException("The settings are not complete:\n- " + string.Join("\n- ", problems));
    }

    static int Bytes(string base64)
    {
        try { return Convert.FromBase64String(base64).Length; } catch (FormatException) { return 0; }
    }
}

public sealed class OpenAiSettings
{
    public string ApiKey { get; set; } = "";
    public string BaseUrl { get; set; } = "https://api.openai.com/v1";
    // The models used unless the owner chose others for a client app or a person, and the ones there are to choose from (separated by spaces).
    public string TextModel { get; set; } = "gpt-6.2-sol";
    public string ImageModel { get; set; } = "gpt-image-2.6-flare";
    public string TextModels { get; set; } = "gpt-6.2-astra gpt-6.2-sol gpt-6.1-terra gpt-6-luna";
    public string ImageModels { get; set; } = "gpt-image-2.6-flare gpt-image-2.6-sunburst";

    public string[] TextChoices => Choices(TextModels, TextModel);
    public string[] ImageChoices => Choices(ImageModels, ImageModel);
    static string[] Choices(string list, string usual) => [.. list.Split(' ', StringSplitOptions.RemoveEmptyEntries).Prepend(usual).Distinct()];

    /// <summary>The first choice that is still offered: the person's, then the client app's, then the usual one.</summary>
    public static string Pick(string[] offered, params string[] wanted) => wanted.FirstOrDefault(offered.Contains) ?? offered[0];

    public string ImageQuality { get; set; } = "medium";
}

public sealed class SocialSettings
{
    public string MetaAppId { get; set; } = "";
    public string MetaAppSecret { get; set; } = "";
    public string MetaConfigId { get; set; } = "";
    public string InstagramAppId { get; set; } = "";
    public string InstagramAppSecret { get; set; } = "";
    public string LinkedInClientId { get; set; } = "";
    public string LinkedInClientSecret { get; set; } = "";
    public string LinkedInScopes { get; set; } = "openid profile w_member_social";
    public string LinkedInVersion { get; set; } = "202611";
    public string GoogleClientId { get; set; } = "";
    public string GoogleClientSecret { get; set; } = "";
    /// <summary>Tests only: every network address is sent here instead.</summary>
    public string FakeBase { get; set; } = "";
    public int InstagramPollMs { get; set; } = 3000;
    public int LinkedInPollMs { get; set; } = 5000;
}

/// <summary>Sizes used both by the code and by the database.</summary>
public static class Limits
{
    public const int Caption = 500, Design = 20_000, Places = 400_000, Picture = 4 * 1024 * 1024, Video = 100 * 1024 * 1024;
    public const int PostsPerUser = 2000, PicturesPerUser = 1000, VideosPerUser = 60;
}

/// <summary>An error whose message is safe to show to the caller.</summary>
public sealed class ApiException(int status, string code, string message) : Exception(message)
{
    public int Status { get; } = status;
    public string Code { get; } = code;
    public static ApiException Bad(string message, string code = "invalid_request") => new(400, code, message);
    public static ApiException NotFound(string what) => new(404, "not_found", $"{what} was not found.");
    public static ApiException Conflict(string message) => new(409, "conflict", message);
}

public static class Text
{
    /// <summary>Trims, collapses spaces, and refuses anything longer than <paramref name="max"/>.</summary>
    public static string Line(string? value, int max, string field, bool required = false)
    {
        var text = string.Join(' ', (value ?? "").Split((char[]?)null, StringSplitOptions.RemoveEmptyEntries));
        if (required && text == "") throw ApiException.Bad($"\"{field}\" is required.");
        if (text.Length > max) throw ApiException.Bad($"\"{field}\" can be at most {max} characters.");
        return text;
    }

    /// <summary>Like Line, but keeps line breaks.</summary>
    public static string Block(string? value, int max, string field, bool required = false)
    {
        var text = (value ?? "").Replace("\r\n", "\n").Trim();
        if (required && text == "") throw ApiException.Bad($"\"{field}\" is required.");
        if (text.Length > max) throw ApiException.Bad($"\"{field}\" can be at most {max} characters.");
        return text;
    }

    public static string Cut(string? value, int max) => value is null ? "" : value.Length <= max ? value : value[..max];

    /// <summary>Cuts at a space, so no word or emoji is split.</summary>
    public static string Short(string value, int max)
    {
        if (value.Length <= max) return value;
        var space = value.LastIndexOfAny([' ', '\n'], max);
        if (space < max / 2) space = char.IsHighSurrogate(value[max - 1]) ? max - 1 : max;
        return value[..space].TrimEnd();
    }

    public static string Color(string? value, string fallback, string field)
    {
        if (string.IsNullOrWhiteSpace(value)) return fallback;
        if (!System.Text.RegularExpressions.Regex.IsMatch(value, "^#[0-9A-Fa-f]{6}\\z")) throw ApiException.Bad($"\"{field}\" must look like #1171EF.");
        return value.ToUpperInvariant();
    }

    public static string Url(string? value, string field)
    {
        var text = Line(value, 500, field);
        if (text != "" && !(Uri.TryCreate(text, UriKind.Absolute, out var uri) && uri.Scheme is "https" or "http")) throw ApiException.Bad($"\"{field}\" must be a web address.");
        // Stored as plain characters: other scripts in the path are written the way browsers send them (%E0%A4...).
        if (!IsPlain(text)) text = new Uri(text).AbsoluteUri;
        return IsPlain(text) && text.Length <= 500 ? text : throw ApiException.Bad($"\"{field}\" must be a web address of at most 500 plain characters.");
    }

    /// <summary>Only visible ASCII characters and spaces, so it can be kept in a varchar column.</summary>
    public static bool IsPlain(string value) => value.All(c => c is >= ' ' and <= '~');

    /// <summary>For ids and links that networks give us.</summary>
    public static string Plain(string? value, int max) => Cut(string.Concat((value ?? "").Where(c => c is > ' ' and <= '~')), max);

    public static string RandomUrlSafe(int bytes) => Convert.ToBase64String(RandomNumberGenerator.GetBytes(bytes)).TrimEnd('=').Replace('+', '-').Replace('/', '_');
}
