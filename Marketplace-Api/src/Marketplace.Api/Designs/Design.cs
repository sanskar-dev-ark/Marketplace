using System.Text.Json;
using System.Text.Json.Serialization;
using System.Text.RegularExpressions;

namespace Marketplace.Api.Designs;

/// <summary>A design is plain JSON on a 1080 x 1080 canvas. Elements are drawn in order, first at the back.
/// Colours are brand tokens wherever possible, so one template takes on the colours of whoever uses it, and "brand" is
/// an empty slot filled with the logo and name when it is drawn. Pictures are "media:{id}", never a web address.</summary>
public sealed class Design
{
    public int Version { get; set; } = 1;
    public Background Background { get; set; } = new();
    public List<Element> Elements { get; set; } = [];

    public Element? Role(string role) => Elements.Find(e => e.Role == role);
    public IEnumerable<Element> Texts => DesignRules.TextRoles.Select(Role).OfType<Element>();
    public string ToJson()
    {
        var json = JsonSerializer.Serialize(this, Json);
        return json.Length <= Limits.Design ? json : throw ApiException.Bad("The design has too much in it. Remove some elements or text.");
    }
    public static Design FromJson(string json) => JsonSerializer.Deserialize<Design>(json, Json)!;
    public Design Clone() => FromJson(ToJson());

    public static readonly JsonSerializerOptions Json = new(JsonSerializerDefaults.Web) { DefaultIgnoreCondition = JsonIgnoreCondition.WhenWritingNull };
}

public sealed class Background
{
    public string? Type { get; set; }
    public string? Color { get; set; }
    public string? Color2 { get; set; }
    public double? Angle { get; set; }
    public double? Scrim { get; set; }
    public string? Src { get; set; }
}

public sealed class Element
{
    public string? Id { get; set; }
    public string? Type { get; set; }
    public string? Role { get; set; }
    public double? X { get; set; }
    public double? Y { get; set; }
    public double? W { get; set; }
    public double? H { get; set; }
    public string? Color { get; set; }
    public double? Radius { get; set; }
    // text
    public string? Text { get; set; }
    public string? Fill { get; set; }
    public double? Size { get; set; }
    public int? Weight { get; set; }
    public string? Align { get; set; }
    public string? Valign { get; set; }
    public bool? Uppercase { get; set; }
    // shape
    public string? Shape { get; set; }
    public double? Opacity { get; set; }
    public bool? Shadow { get; set; }
    // picture
    public string? Src { get; set; }
    // brand
    public bool? ShowLogo { get; set; }
    public bool? ShowName { get; set; }
}

public static partial class DesignRules
{
    public const double Canvas = 1080, Safe = 56;
    public const int MaxElements = 24;
    public static readonly string[] TextRoles = ["badge", "headline", "subline", "detail", "cta"];
    public static readonly string[] Parts = ["background", "decor", "picture", .. TextRoles, "brand"];
    public static readonly string[] ColorTokens = ["primary", "secondary", "primaryDark", "primaryLight", "secondaryLight", "ink", "muted", "white", "night"];
    public static readonly string[] Shapes = ["rect", "circle", "triangle", "ring", "dots", "cross", "quote"];
    public static readonly Dictionary<string, int> MaxChars = new() { ["badge"] = 28, ["headline"] = 90, ["subline"] = 140, ["detail"] = 90, ["cta"] = 32 };

    [GeneratedRegex("^#[0-9a-fA-F]{6}\\z")] private static partial Regex Hex();

    public static string NewId(string prefix) => $"{prefix}_{Marketplace.Api.Text.RandomUrlSafe(6)}";

    static double Num(double? v, double fallback, double min, double max) => Math.Clamp(v is null || double.IsNaN(v.Value) ? fallback : v.Value, min, max);
    static string OneOf(string? v, string fallback, params string[] list) => list.Contains(v) ? v! : fallback;
    static string Colour(string? v, string fallback) => v is not null && (ColorTokens.Contains(v) || Hex().IsMatch(v)) ? v : fallback;
    public static int? MediaId(string? src) => src is not null && src.StartsWith("media:") && int.TryParse(src[6..], System.Globalization.NumberStyles.None, null, out var id) && id > 0 ? id : null;
    static string? Source(string? src) => MediaId(src) is { } id ? $"media:{id}" : null;

    /// <summary>Anything from the AI, a caller or storage passes through here first. Unknown things are dropped, the rest is put in range.</summary>
    public static Design Normalize(Design? raw)
    {
        var bg = raw?.Background ?? new();
        var type = OneOf(bg.Type, "solid", "solid", "gradient", "picture");
        var design = new Design
        {
            Background = new()
            {
                Type = type, Color = Colour(bg.Color, type == "solid" ? "white" : "primary"), Color2 = Colour(bg.Color2, "secondary"),
                Angle = Num(bg.Angle, 45, 0, 360), Scrim = Num(bg.Scrim, 0, 0, 0.95), Src = Source(bg.Src)
            }
        };
        var ids = new HashSet<string>();
        var roles = new HashSet<string>();
        foreach (var item in (raw?.Elements ?? []).Take(MaxElements))
        {
            if (NormalizeElement(item) is not { } el) continue;
            // One headline, one button, one logo slot. Only shapes repeat.
            if (el.Role != "decor" && !roles.Add(el.Role!)) continue;
            if (!ids.Add(el.Id!)) ids.Add(el.Id = NewId(el.Role!));
            design.Elements.Add(el);
        }
        return design;
    }

    static Element? NormalizeElement(Element? raw)
    {
        if (raw?.Type is not ("text" or "shape" or "picture" or "brand")) return null;
        var minSide = raw.Type == "shape" ? 4 : 40;
        double w = Num(raw.W, 400, minSide, Canvas * 1.5), h = Num(raw.H, 120, minSide, Canvas * 1.5);
        var el = new Element { Type = raw.Type, W = w, H = h };
        if (raw.Type == "shape")
        {
            // Shapes may run off the edge, but never leave the canvas completely.
            (el.X, el.Y) = (Num(raw.X, 0, -w + 10, Canvas - 10), Num(raw.Y, 0, -h + 10, Canvas - 10));
            (el.Role, el.Shape, el.Color) = ("decor", OneOf(raw.Shape, "rect", Shapes), Colour(raw.Color, "primary"));
            (el.Opacity, el.Radius, el.Shadow) = (Num(raw.Opacity, 1, 0.04, 1), Num(raw.Radius, 0, 0, 540), raw.Shadow ?? false);
        }
        else
        {
            (el.W, el.H) = (Math.Min(w, Canvas), Math.Min(h, Canvas));
            (el.X, el.Y) = (Num(raw.X, Safe, 0, Canvas - el.W.Value), Num(raw.Y, Safe, 0, Canvas - el.H.Value));
            if (raw.Type == "text")
            {
                if (!TextRoles.Contains(raw.Role)) return null;
                var head = raw.Role == "headline";
                el.Role = raw.Role;
                el.Text = Clean(raw.Text, raw.Role!);
                el.Color = Colour(raw.Color, "ink");
                el.Fill = raw.Fill is null ? null : Colour(raw.Fill, "white");
                el.Size = Num(raw.Size, head ? 92 : 42, 24, 160);
                el.Weight = (int)Num(raw.Weight, head ? 700 : 400, 400, 800);
                el.Align = OneOf(raw.Align, "left", "left", "center", "right");
                el.Valign = OneOf(raw.Valign, "top", "top", "middle", "bottom");
                el.Uppercase = raw.Uppercase ?? false;
                el.Radius = Num(raw.Radius, 20, 0, 200);
            }
            else if (raw.Type == "picture") (el.Role, el.Src, el.Radius) = ("picture", Source(raw.Src), Num(raw.Radius, 0, 0, 540));
            else (el.Role, el.Align, el.ShowLogo, el.ShowName) = ("brand", OneOf(raw.Align, "left", "left", "center", "right"), raw.ShowLogo ?? true, raw.ShowName ?? true);
        }
        el.Id = raw.Id is { Length: > 0 and <= 60 } id ? id : NewId(el.Role!);
        return el;
    }

    static string Clean(string? text, string role)
    {
        var line = string.Join(' ', (text ?? "").Split((char[]?)null, StringSplitOptions.RemoveEmptyEntries));
        return Marketplace.Api.Text.Cut(line, MaxChars[role]);
    }

    public static Design WithTexts(Design design, IReadOnlyDictionary<string, string?> texts)
    {
        var next = design.Clone();
        foreach (var el in next.Elements.Where(e => e.Type == "text"))
            if (texts.TryGetValue(el.Role!, out var text) && text is not null) el.Text = Clean(text, el.Role!);
        return next;
    }

    /// <summary>A template's date, time or place is only an example. It is cleared when a post starts from the template,
    /// so "9 AM to 1 PM" is never published by accident.</summary>
    public static Design StartFrom(Design template) => WithTexts(template, new Dictionary<string, string?> { ["detail"] = "" });

    /// <summary>How many characters read well in each text box, so the AI writes to size.</summary>
    public static Dictionary<string, int> TextBudgets(Design design) => design.Texts.ToDictionary(e => e.Role!, e =>
    {
        var readable = Math.Max(26, e.Size!.Value * 0.72);
        var lines = Math.Max(1, Math.Floor(e.H!.Value / (readable * 1.2)));
        var perLine = Math.Floor((e.W!.Value - (e.Fill is null ? 0 : 48)) / (readable * 0.54));
        return (int)Math.Max(8, Math.Min(MaxChars[e.Role!], Math.Floor(lines * perLine * 0.85)));
    });

    public static IEnumerable<int> MediaIds(Design design) => design.Elements.Select(e => e.Src).Append(design.Background.Src).Select(MediaId).OfType<int>().Distinct();

    /// <summary>Where a new picture goes: the picture box if there is one, otherwise behind everything.</summary>
    public static bool HasPictureBox(Design design) => design.Background.Type != "picture" && design.Role("picture") is not null;
    public static Design PlacePicture(Design design, int mediaId)
    {
        var next = design.Clone();
        if (HasPictureBox(next)) next.Role("picture")!.Src = $"media:{mediaId}";
        else
        {
            if (next.Background.Type != "picture") next.Background.Scrim = 0.8;
            (next.Background.Type, next.Background.Src) = ("picture", $"media:{mediaId}");
        }
        return next;
    }

    /// <summary>The AI never sees picture ids. This puts them back into what it returned.</summary>
    public static Design RestorePictures(Design design, Design original)
    {
        var (behind, box) = (original.Background.Src, original.Role("picture")?.Src);
        design.Background.Src = design.Background.Type == "picture" ? behind ?? box : null;
        if (design.Role("picture") is { } picture) picture.Src = box ?? behind;
        return design;
    }

    /// <summary>Makes sure text, picture and logo do not sit on top of each other. For designs from the AI or from combining,
    /// never for something a person placed by hand.</summary>
    public static Design Repair(Design input)
    {
        const double gap = 18, limit = Canvas - Safe;
        var design = input.Clone();
        var blocks = design.Elements.Where(e => e.Type is "text" or "brand").ToList();
        if (blocks.Count == 0) return design;
        foreach (var el in blocks)
        {
            el.W = Math.Min(el.W!.Value, Canvas - Safe * 2);
            el.X = Math.Clamp(el.X!.Value, Safe, Canvas - Safe - el.W.Value);
        }
        double Stack()
        {
            blocks.Sort((a, b) => a.Y != b.Y ? a.Y!.Value.CompareTo(b.Y!.Value) : a.X!.Value.CompareTo(b.X!.Value));
            var placed = new List<Element>();
            foreach (var el in blocks)
            {
                var y = Math.Max(el.Y!.Value, Safe);
                foreach (var p in placed.Where(p => p.X < el.X + el.W && el.X < p.X + p.W))
                    if (y < p.Y!.Value + p.H!.Value + gap) y = p.Y.Value + p.H.Value + gap;
                el.Y = y;
                placed.Add(el);
            }
            return blocks.Max(e => e.Y!.Value + e.H!.Value);
        }
        var bottom = Stack();
        // Too tall: use the free space above first, then shrink the boxes (text sizes itself to its box).
        for (var i = 0; bottom > limit && i < 12; i++)
        {
            foreach (var el in blocks)
            {
                el.Y = Math.Max(Safe, el.Y!.Value - (bottom - limit));
                el.H = Math.Max(el.Type == "brand" ? 72 : el.Role == "headline" ? 130 : 44, el.H!.Value * 0.92);
            }
            bottom = Stack();
        }
        foreach (var el in blocks) (el.Y, el.H) = (Math.Round(Math.Min(el.Y!.Value, Canvas - el.H!.Value)), Math.Round(el.H.Value));
        return design;
    }

    /// <summary>One design from parts of several. picks: part name to the design it is taken from.</summary>
    public static Design Combine(IReadOnlyDictionary<string, Design> picks)
    {
        var raw = new Design { Background = picks.TryGetValue("background", out var b) ? b.Clone().Background : new() { Type = "solid", Color = "white" } };
        foreach (var part in Parts.Skip(1))
            if (picks.TryGetValue(part, out var from))
                foreach (var el in from.Clone().Elements.Where(e => e.Role == part)) { el.Id = NewId(part); raw.Elements.Add(el); }
        var design = Normalize(raw);
        // Parts keep the height they had, which can break the reading order: label above the headline, the rest below it.
        if (design.Role("headline") is { } headline)
            foreach (var el in design.Texts)
            {
                if (el.Role == "badge" && el.Y >= headline.Y) el.Y = Math.Max(0, headline.Y!.Value - 1);
                if (el.Role is "subline" or "detail" or "cta" && el.Y <= headline.Y) el.Y = Math.Min(Canvas - el.H!.Value, headline.Y!.Value + headline.H!.Value);
            }
        return Repair(design);
    }
}
