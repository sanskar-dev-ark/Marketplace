using System.ComponentModel.DataAnnotations;
using Microsoft.EntityFrameworkCore;

namespace Marketplace.Api.Data;

// Column rules: ids are int; text people write is nvarchar (any language), all other text is varchar; everything has a
// limit; yes/no is bit; times are UTC to the second (see MarketplaceDb). SchemaTests checks this on the real tables.

/// <summary>Belongs to one client app. MarketplaceDb filters every read by it and checks every write.</summary>
public interface IOwnedByClient { int ClientId { get; set; } }

public class ClientApp
{
    public int Id { get; set; }
    [MaxLength(100)] public string Name { get; set; } = "";
    public bool Active { get; set; } = true;
    /// <summary>Origins whose pages may call us from a browser and receive people back from a sign-in, separated by spaces.</summary>
    [MaxLength(2000), Unicode(false)] public string AllowedOrigins { get; set; } = "";
    /// <summary>Where we fetch a user's details. {userId} is replaced. Empty: the client app sends them.</summary>
    [MaxLength(500), Unicode(false)] public string ProfileUrl { get; set; } = "";
    [MaxLength(60), Unicode(false)] public string ProfileKeyHeader { get; set; } = "";
    [MaxLength(800), Unicode(false)] public string ProfileKeyEncrypted { get; set; } = "";
    /// <summary>JSON: our field name to the path in their answer, e.g. {"name":"data.clinicName"}.</summary>
    [MaxLength(2000), Unicode(false)] public string ProfileFields { get; set; } = "";
    public int DailyTextPerUser { get; set; } = 150;
    public int DailyPicturesPerUser { get; set; } = 25;
    /// <summary>For the whole app, so that a stolen key cannot use up a month in one day.</summary>
    public int DailyText { get; set; } = 300;
    public int DailyPictures { get; set; } = 50;
    public int MonthlyText { get; set; } = 2000;
    public int MonthlyPictures { get; set; } = 300;
    /// <summary>OpenAI models the owner chose for everyone in this app. Empty: the usual ones.</summary>
    [MaxLength(50), Unicode(false)] public string TextModel { get; set; } = "";
    [MaxLength(50), Unicode(false)] public string ImageModel { get; set; } = "";
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}

[Index(nameof(ClientId))]
public class ApiKey
{
    public int Id { get; set; }
    public int ClientId { get; set; }
    public ClientApp Client { get; set; } = null!;
    [MaxLength(100)] public string Name { get; set; } = "";
    /// <summary>SHA-256 of the secret part. The key itself is shown once and never stored.</summary>
    [MaxLength(32)] public byte[] SecretHash { get; set; } = [];
    /// <summary>May this key create admin tokens? Off for a key that only serves end users.</summary>
    public bool CanAdmin { get; set; }
    /// <summary>The servers that may use it: addresses or ranges separated by spaces, or "*" for anywhere. Empty: nobody.</summary>
    [MaxLength(500), Unicode(false)] public string AllowedIps { get; set; } = "";
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime? ExpiresAt { get; set; }
    public DateTime? RevokedAt { get; set; }
    public DateTime? LastUsedAt { get; set; }
}

[Index(nameof(ClientId), nameof(ExternalId), IsUnique = true)]
public class EndUser : IOwnedByClient
{
    public int Id { get; set; }
    public int ClientId { get; set; }
    /// <summary>The client app's own id for this person or business: a UUID, a number or any plain text.</summary>
    [MaxLength(200), Unicode(false)] public string ExternalId { get; set; } = "";
    [MaxLength(100)] public string Name { get; set; } = "";
    [MaxLength(120)] public string Tagline { get; set; } = "";
    [MaxLength(2000)] public string Description { get; set; } = "";
    [MaxLength(500), Unicode(false)] public string Website { get; set; } = "";
    [MaxLength(7), Unicode(false)] public string PrimaryColor { get; set; } = "";
    [MaxLength(7), Unicode(false)] public string SecondaryColor { get; set; } = "";
    public int? LogoMediaId { get; set; }
    public Media? Logo { get; set; }
    public DateTime? ProfileUpdatedAt { get; set; }
    /// <summary>OpenAI models the owner chose for this one person, such as an admin. Empty: the client app's.</summary>
    [MaxLength(50), Unicode(false)] public string TextModel { get; set; } = "";
    [MaxLength(50), Unicode(false)] public string ImageModel { get; set; } = "";
}

[Index(nameof(UserId))]
public class BrandKit : IOwnedByClient
{
    public int Id { get; set; }
    public int ClientId { get; set; }
    public int UserId { get; set; }
    [MaxLength(100)] public string Name { get; set; } = "";
    [MaxLength(120)] public string Tagline { get; set; } = "";
    /// <summary>What the business does. The AI writes from this.</summary>
    [MaxLength(2000)] public string Description { get; set; } = "";
    [MaxLength(7), Unicode(false)] public string PrimaryColor { get; set; } = Designs.Palette.DefaultPrimary;
    [MaxLength(7), Unicode(false)] public string SecondaryColor { get; set; } = Designs.Palette.DefaultSecondary;
    public int? LogoMediaId { get; set; }
    public int? AudienceId { get; set; }
    public bool IsDefault { get; set; }
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;
    [Timestamp] public byte[] Version { get; set; } = [];
}

[Index(nameof(ClientId), nameof(Name), IsUnique = true)]
public class Audience : IOwnedByClient
{
    public int Id { get; set; }
    public int ClientId { get; set; }
    [MaxLength(80)] public string Name { get; set; } = "";
    [MaxLength(500)] public string Description { get; set; } = "";
    /// <summary>What the AI should know about reaching these people. Seen by admins only.</summary>
    [MaxLength(4000)] public string Guidance { get; set; } = "";
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;
}

[Index(nameof(ClientId), nameof(Published))]
public class Template : IOwnedByClient
{
    public int Id { get; set; }
    public int ClientId { get; set; }
    [MaxLength(80)] public string Name { get; set; } = "";
    /// <summary>What it is for: "Offer", "Greeting", "Event"... The admin's own words.</summary>
    [MaxLength(60)] public string Type { get; set; } = "";
    [MaxLength(300)] public string Description { get; set; } = "";
    public int? AudienceId { get; set; }
    public Audience? Audience { get; set; }
    public bool Published { get; set; }
    public string DesignJson { get; set; } = "";
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;
    [Timestamp] public byte[] Version { get; set; } = [];
}

[Index(nameof(ClientId), nameof(UserId))]
/// <summary>A picture, or a video of a post (ContentType video/mp4).</summary>
public class Media : IOwnedByClient
{
    public int Id { get; set; }
    public int ClientId { get; set; }
    /// <summary>Whose picture it is. Null: made by an admin for the library, so every user of the client app may use it.</summary>
    public int? UserId { get; set; }
    [MaxLength(20), Unicode(false)] public string ContentType { get; set; } = "";
    public short Width { get; set; }
    public short Height { get; set; }
    public MediaContent Content { get; set; } = null!;
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}

public class MediaContent
{
    [Key] public int MediaId { get; set; }
    public byte[] Bytes { get; set; } = [];
}

[Index(nameof(UserId), nameof(Network), IsUnique = true)]
public class Connection : IOwnedByClient
{
    public int Id { get; set; }
    public int ClientId { get; set; }
    public int UserId { get; set; }
    [MaxLength(20), Unicode(false)] public string Network { get; set; } = "";
    /// <summary>The Pages or profiles this login can post to, with their tokens. Encrypted; never returned.</summary>
    public string PlacesEncrypted { get; set; } = "";
    [MaxLength(200), Unicode(false)] public string SelectedId { get; set; } = "";
    public DateTime ConnectedAt { get; set; } = DateTime.UtcNow;
    /// <summary>When the login ends for good and the person must sign in again.</summary>
    public DateTime? EndsAt { get; set; }
    public bool Expired { get; set; }
}

/// <summary>A sign-in that was started and not finished yet. Deleted the moment it is used.</summary>
public class ConnectAttempt : IOwnedByClient
{
    public int Id { get; set; }
    public int ClientId { get; set; }
    public int UserId { get; set; }
    [MaxLength(20), Unicode(false)] public string Network { get; set; } = "";
    [MaxLength(32)] public byte[] StateHash { get; set; } = [];
    /// <summary>The client app's page the person returns to.</summary>
    [MaxLength(500), Unicode(false)] public string ReturnUrl { get; set; } = "";
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}

public enum PostStatus { Draft, Scheduled, Publishing, Published, Failed }
public enum ResultStatus { Pending, Published, ByHand, Failed }

[Index(nameof(UserId), nameof(ScheduledAt))]
[Index(nameof(Status), nameof(ScheduledAt))]
public class Post : IOwnedByClient
{
    public int Id { get; set; }
    public int ClientId { get; set; }
    public int UserId { get; set; }
    public PostStatus Status { get; set; }
    [MaxLength(Limits.Caption)] public string Caption { get; set; } = "";
    /// <summary>Networks to post to, separated by spaces.</summary>
    [MaxLength(60), Unicode(false)] public string Networks { get; set; } = "";
    public int? BrandKitId { get; set; }
    public int? TemplateId { get; set; }
    public string? DesignJson { get; set; }
    /// <summary>The finished picture, drawn when the post was saved.</summary>
    public int? ImageMediaId { get; set; }
    public Media? Image { get; set; }
    /// <summary>The video that goes out. The finished picture is then its cover, for networks that take no video.</summary>
    public int? VideoMediaId { get; set; }
    public Media? Video { get; set; }
    /// <summary>The moment of the video that is its cover, in milliseconds.</summary>
    public int? CoverAtMs { get; set; }
    public DateTime? ScheduledAt { get; set; }
    public DateTime? PublishedAt { get; set; }
    public DateTime? ClaimedAt { get; set; }
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;
    /// <summary>Changes on every save, so an edit cannot slip in while the post is being published.</summary>
    [Timestamp] public byte[] Version { get; set; } = [];
    public List<PostResult> Results { get; set; } = [];
}

[Index(nameof(PostId), nameof(Network), IsUnique = true)]
public class PostResult
{
    public int Id { get; set; }
    public int PostId { get; set; }
    [MaxLength(20), Unicode(false)] public string Network { get; set; } = "";
    public ResultStatus Status { get; set; }
    [MaxLength(300), Unicode(false)] public string ExternalId { get; set; } = "";
    [MaxLength(500), Unicode(false)] public string Url { get; set; } = "";
    [MaxLength(500)] public string Message { get; set; } = "";
    public DateTime At { get; set; } = DateTime.UtcNow;
}

/// <summary>AI calls counted per person per day. The monthly limit of a client app is the sum.</summary>
[PrimaryKey(nameof(ClientId), nameof(Day), nameof(UserId), nameof(Kind))]
public class AiUsage
{
    public int ClientId { get; set; }
    public DateOnly Day { get; set; }
    public int UserId { get; set; }
    [MaxLength(10), Unicode(false)] public string Kind { get; set; } = "";
    public int Count { get; set; }
}

[Index(nameof(ClientId), nameof(At))]
public class AuditEntry
{
    public int Id { get; set; }
    public DateTime At { get; set; } = DateTime.UtcNow;
    public int? ClientId { get; set; }
    public int? UserId { get; set; }
    [MaxLength(60), Unicode(false)] public string Action { get; set; } = "";
    [MaxLength(300)] public string Detail { get; set; } = "";
    [MaxLength(45), Unicode(false)] public string Ip { get; set; } = "";
}
