using System.Collections.Concurrent;
using SkiaSharp;
using SkiaSharp.HarfBuzz;

namespace Marketplace.Api.Designs;

public sealed record BrandLook(string Name, string PrimaryColor, string SecondaryColor, byte[]? Logo);

public static class Palette
{
    public const string DefaultPrimary = "#303F9F", DefaultSecondary = "#1171EF";
    static readonly SKColor Ink = SKColor.Parse("#192A3E");

    public static Dictionary<string, SKColor> For(BrandLook brand)
    {
        var primary = SKColor.Parse(brand.PrimaryColor);
        var secondary = SKColor.Parse(brand.SecondaryColor);
        return new()
        {
            ["primary"] = primary, ["secondary"] = secondary, ["primaryDark"] = Mix(primary, SKColors.Black, 0.25), ["primaryLight"] = Mix(primary, SKColors.White, 0.9),
            ["secondaryLight"] = Mix(secondary, SKColors.White, 0.4), ["ink"] = Ink, ["muted"] = SKColor.Parse("#566174"), ["white"] = SKColors.White, ["night"] = SKColor.Parse("#0F1B2D")
        };
    }

    static SKColor Mix(SKColor a, SKColor b, double amount)
    {
        byte M(byte x, byte y) => (byte)Math.Round(x + (y - x) * amount);
        return new(M(a.Red, b.Red), M(a.Green, b.Green), M(a.Blue, b.Blue));
    }

    static double Luminance(SKColor c)
    {
        static double Channel(byte v) { var s = v / 255.0; return s <= 0.03928 ? s / 12.92 : Math.Pow((s + 0.055) / 1.055, 2.4); }
        return 0.2126 * Channel(c.Red) + 0.7152 * Channel(c.Green) + 0.0722 * Channel(c.Blue);
    }

    public static double Contrast(SKColor a, SKColor b)
    {
        var (x, y) = (Luminance(a), Luminance(b));
        return (Math.Max(x, y) + 0.05) / (Math.Min(x, y) + 0.05);
    }

    /// <summary>A template made with one brand is used with another, so a colour can become unreadable. Then the text turns
    /// white or ink, whichever reads better.</summary>
    public static SKColor Readable(SKColor wanted, SKColor behind) =>
        Contrast(wanted, behind) >= 3 ? wanted : Contrast(SKColors.White, behind) >= Contrast(Ink, behind) ? SKColors.White : Ink;

    public static SKColor InkOn(SKColor behind) => Readable(Ink, behind);
}

/// <summary>Turns a design into a picture. The same code draws previews and what is published.</summary>
public sealed class Renderer
{
    const float C = (float)DesignRules.Canvas, Line = 1.18f;
    static readonly Dictionary<int, SKTypeface> Roboto = new[] { (400, "Regular"), (500, "Medium"), (700, "Bold"), (800, "Black") }.ToDictionary(f => f.Item1, f =>
    {
        using var file = typeof(Renderer).Assembly.GetManifestResourceStream($"Marketplace.Api.Fonts.Roboto-{f.Item2}.ttf")!;
        return SKTypeface.FromStream(file);
    });
    // Scripts Roboto does not have, such as Devanagari and Gujarati, come from the fonts installed on the server.
    static readonly ConcurrentDictionary<(int Block, int Weight), SKTypeface> Fallbacks = new();

    static SKTypeface Face(int weight) => Roboto[Roboto.Keys.MinBy(k => Math.Abs(k - weight))];

    static SKTypeface FaceFor(int codepoint, int weight)
    {
        var face = Face(weight);
        using var font = new SKFont(face);
        if (codepoint <= 32 || font.ContainsGlyph(codepoint)) return face;
        return Fallbacks.GetOrAdd((codepoint >> 5, weight), _ => SKFontManager.Default.MatchCharacter(null, new SKFontStyle(weight, 5, SKFontStyleSlant.Upright), null, codepoint) ?? face);
    }

    /// <param name="media">Bytes of every picture the design uses.</param>
    public byte[] Render(Design design, BrandLook brand, IReadOnlyDictionary<int, byte[]> media, int size = (int)C)
    {
        using var draw = new Drawing(design, brand, media);
        return draw.Export(size);
    }

    sealed class Drawing : IDisposable
    {
        readonly SKBitmap bitmap = new(new SKImageInfo((int)C, (int)C, SKColorType.Rgba8888, SKAlphaType.Premul));
        readonly SKCanvas canvas;
        readonly Dictionary<string, SKColor> colors;
        readonly Dictionary<int, SKBitmap> pictures = [];
        readonly Dictionary<SKTypeface, SKShaper> shapers = [];
        readonly Dictionary<(string, int), float> widths = [];

        public Drawing(Design design, BrandLook brand, IReadOnlyDictionary<int, byte[]> media)
        {
            canvas = new(bitmap);
            colors = Palette.For(brand);
            foreach (var (id, bytes) in media) if (SKBitmap.Decode(bytes) is { } picture) pictures[id] = picture;
            DrawBackground(design.Background);
            foreach (var el in design.Elements)
            {
                if (el.Type == "shape") DrawShape(el);
                else if (el.Type == "picture") DrawPicture(el);
                else if (el.Type == "brand") DrawBrand(el, brand);
                else DrawText(el);
            }
        }

        public byte[] Export(int size)
        {
            canvas.Flush();
            using var small = size == (int)C ? null : bitmap.Resize(new SKImageInfo(size, size), new SKSamplingOptions(SKFilterMode.Linear, SKMipmapMode.Linear));
            using var image = SKImage.FromBitmap(small ?? bitmap);
            return image.Encode(SKEncodedImageFormat.Jpeg, 88).ToArray();
        }

        SKColor Color(string token) => colors.TryGetValue(token, out var c) ? c : SKColor.Parse(token);
        static SKRect Box(Element e) => SKRect.Create((float)e.X!, (float)e.Y!, (float)e.W!, (float)e.H!);
        static SKPaint Fill(SKColor color, double opacity = 1) => new() { IsAntialias = true, Color = color.WithAlpha((byte)Math.Round(255 * opacity)) };
        void Round(SKRect r, double radius, SKPaint paint) { var k = (float)Math.Min(radius, Math.Min(r.Width, r.Height) / 2); canvas.DrawRoundRect(r, k, k, paint); }

        // Average colour already drawn under a box.
        SKColor Under(SKRect box)
        {
            int left = Math.Clamp((int)box.Left, 0, bitmap.Width - 1), top = Math.Clamp((int)box.Top, 0, bitmap.Height - 1);
            int right = Math.Clamp((int)box.Right, left + 1, bitmap.Width), bottom = Math.Clamp((int)box.Bottom, top + 1, bitmap.Height);
            int stepX = Math.Max(1, (right - left) / 32), stepY = Math.Max(1, (bottom - top) / 20);
            long r = 0, g = 0, b = 0, n = 0;
            for (var y = top; y < bottom; y += stepY)
                for (var x = left; x < right; x += stepX) { var p = bitmap.GetPixel(x, y); r += p.Red; g += p.Green; b += p.Blue; n++; }
            return new((byte)(r / n), (byte)(g / n), (byte)(b / n));
        }

        void DrawBackground(Background bg)
        {
            var all = SKRect.Create(C, C);
            using var paint = Fill(Color(bg.Color!));
            if (bg.Type == "gradient")
            {
                var angle = bg.Angle!.Value * Math.PI / 180;
                var reach = (Math.Abs(Math.Cos(angle)) + Math.Abs(Math.Sin(angle))) * C / 2;
                float dx = (float)(Math.Cos(angle) * reach), dy = (float)(Math.Sin(angle) * reach);
                paint.Shader = SKShader.CreateLinearGradient(new(C / 2 - dx, C / 2 - dy), new(C / 2 + dx, C / 2 + dy), [Color(bg.Color!), Color(bg.Color2!)], SKShaderTileMode.Clamp);
            }
            canvas.DrawRect(all, paint);
            if (bg.Type != "picture") return;
            Cover(bg.Src, all);
            if (bg.Scrim is not > 0) return;
            // Darkens towards the bottom so text stays readable on any picture.
            SKColor Dark(double k) => new(10, 18, 32, (byte)Math.Round(255 * bg.Scrim.Value * k));
            using var scrim = new SKPaint { Shader = SKShader.CreateLinearGradient(new(0, 0), new(0, C), [Dark(0.2), Dark(0.65), Dark(1)], [0, 0.5f, 1], SKShaderTileMode.Clamp) };
            canvas.DrawRect(all, scrim);
        }

        void Cover(string? src, SKRect box)
        {
            if (DesignRules.MediaId(src) is { } id && pictures.TryGetValue(id, out var picture))
            {
                var ratio = Math.Max(box.Width / picture.Width, box.Height / picture.Height);
                float w = box.Width / ratio, h = box.Height / ratio;
                using var image = SKImage.FromBitmap(picture);
                canvas.DrawImage(image, SKRect.Create((picture.Width - w) / 2, (picture.Height - h) / 2, w, h), box, new SKSamplingOptions(SKFilterMode.Linear, SKMipmapMode.Linear));
                return;
            }
            using var empty = new SKPaint { Shader = SKShader.CreateLinearGradient(new(box.Left, box.Top), new(box.Right, box.Bottom), [SKColor.Parse("#5C6F8F"), SKColor.Parse("#2A3A55")], SKShaderTileMode.Clamp) };
            canvas.DrawRect(box, empty);
        }

        void DrawPicture(Element el)
        {
            canvas.Save();
            var r = (float)Math.Min(el.Radius!.Value, Math.Min(el.W!.Value, el.H!.Value) / 2);
            using var clip = new SKRoundRect(Box(el), r, r);
            canvas.ClipRoundRect(clip, antialias: true);
            Cover(el.Src, Box(el));
            canvas.Restore();
        }

        void DrawShape(Element el)
        {
            var box = Box(el);
            using var paint = Fill(Color(el.Color!), el.Opacity!.Value);
            if (el.Shadow == true) paint.ImageFilter = SKImageFilter.CreateDropShadow(0, 12, 18, 18, new SKColor(25, 42, 62, 41));
            switch (el.Shape)
            {
                case "circle": canvas.DrawOval(box, paint); break;
                case "triangle":
                    // Fills the corner of the canvas it is nearest to.
                    bool right = box.MidX >= C / 2, bottom = box.MidY >= C / 2;
                    float cx = right ? box.Right : box.Left, cy = bottom ? box.Bottom : box.Top;
                    canvas.DrawVertices(SKVertexMode.Triangles, [new(cx, cy), new(right ? box.Left : box.Right, cy), new(cx, bottom ? box.Top : box.Bottom)], null, paint);
                    break;
                case "ring":
                    (paint.Style, paint.StrokeWidth) = (SKPaintStyle.Stroke, 6);
                    Round(SKRect.Create(box.Left + 3, box.Top + 3, Math.Max(1, box.Width - 6), Math.Max(1, box.Height - 6)), el.Radius!.Value, paint);
                    break;
                case "dots":
                    // Pseudo-random but the same every time, so a preview and the published picture match.
                    double s = 7;
                    double Next() { s = (s * 9301 + 49297) % 233280; return s / 233280; }
                    for (var i = (int)Math.Round(Math.Max(6, box.Width * box.Height / 25000)); i > 0; i--)
                    {
                        var radius = 5 + Next() * 16;
                        using var dot = Fill(Color(el.Color!), el.Opacity.Value * (0.4 + Next() * 0.6));
                        double x = box.Left + Next() * box.Width, y = box.Top + Next() * box.Height;
                        canvas.DrawCircle((float)x, (float)y, (float)radius, dot);
                    }
                    break;
                case "cross":
                    var t = Math.Min(box.Width, box.Height) * 0.28f;
                    // One outline, so a see-through cross is not darker in the middle.
                    using (var builder = new SKPathBuilder { FillType = SKPathFillType.Winding })
                    {
                        builder.AddRoundRect(SKRect.Create(box.MidX - t / 2, box.Top, t, box.Height), 6, 6);
                        builder.AddRoundRect(SKRect.Create(box.Left, box.MidY - t / 2, box.Width, t), 6, 6);
                        using var cross = builder.Detach();
                        canvas.DrawPath(cross, paint);
                    }
                    break;
                case "quote":
                    using (var font = new SKFont(Face(800), box.Height * 1.9f)) canvas.DrawText("“", box.Left, box.Top + font.Size * 0.78f, SKTextAlign.Left, font, paint);
                    break;
                default: Round(box, el.Radius!.Value, paint); break;
            }
        }

        /* ---------- text ---------- */

        IEnumerable<(string Text, SKTypeface Face)> Runs(string text, int weight)
        {
            var start = 0;
            SKTypeface? current = null;
            for (var i = 0; i < text.Length; i += char.IsSurrogatePair(text, i) ? 2 : 1)
            {
                var code = char.IsSurrogate(text[i]) ? (char.IsSurrogatePair(text, i) ? char.ConvertToUtf32(text, i) : 0xFFFD) : text[i];
                // Spaces, joiners and marks stay with the letters around them, or the script would fall apart.
                var glue = code <= 32 || code is 0x200C or 0x200D || char.GetUnicodeCategory(text, i) is System.Globalization.UnicodeCategory.NonSpacingMark or System.Globalization.UnicodeCategory.SpacingCombiningMark;
                var face = glue && current is not null ? current : FaceFor(code, weight);
                if (current is not null && face != current) { yield return (text[start..i], current); start = i; }
                current = face;
            }
            if (current is not null) yield return (text[start..], current);
        }

        SKShaper Shaper(SKTypeface face) => shapers.TryGetValue(face, out var shaper) ? shaper : shapers[face] = new SKShaper(face);

        // Measured once at 100 px and scaled, because fitting tries many sizes.
        float Width(string text, float px, int weight)
        {
            if (!widths.TryGetValue((text, weight), out var at100))
            {
                foreach (var (run, face) in Runs(text, weight)) { using var font = new SKFont(face, 100); at100 += Shaper(face).Shape(run, font).Width; }
                widths[(text, weight)] = at100;
            }
            return at100 * px / 100;
        }

        void Write(string text, float x, float middle, float px, int weight, SKColor color)
        {
            using var paint = Fill(color);
            using var main = new SKFont(Face(weight), px);
            var baseline = middle - (main.Metrics.Ascent + main.Metrics.Descent) / 2;
            foreach (var (run, face) in Runs(text, weight))
            {
                using var font = new SKFont(face, px) { Subpixel = true };
                canvas.DrawShapedText(Shaper(face), run, x, baseline, SKTextAlign.Left, font, paint);
                x += Shaper(face).Shape(run, font).Width;
            }
        }

        List<string> Wrap(string text, float max, float px, int weight)
        {
            var lines = new List<string>();
            var line = "";
            foreach (var word in text.Split(' ', StringSplitOptions.RemoveEmptyEntries))
            {
                var test = line == "" ? word : $"{line} {word}";
                if (line == "" || Width(test, px, weight) <= max) line = test;
                else { lines.Add(line); line = word; }
            }
            if (line != "") lines.Add(line);
            return lines;
        }

        // Largest size at which the text fits its box; at the smallest size it is cut with an ellipsis.
        (List<string> Lines, float Px) Fit(string text, float w, float h, float size, int weight)
        {
            for (var px = size; px >= 24; px -= 2)
            {
                var lines = Wrap(text, w, px, weight);
                if (lines.Count * px * Line > h + 2 || lines.Any(l => Width(l, px, weight) > w + 1)) continue;
                // Even out the lines, so the last one is not a single leftover word.
                var best = lines;
                for (var width = w * 0.95f; lines.Count > 1 && width > w * 0.55f; width -= w * 0.05f)
                {
                    var next = Wrap(text, width, px, weight);
                    if (next.Count != lines.Count || next.Any(l => Width(l, px, weight) > width)) break;
                    best = next;
                }
                return (best, px);
            }
            var small = Wrap(text, w, 24, weight).Select(l => Shorten(l, w, 24, weight)).ToList();
            var max = Math.Max(1, (int)(h / (24 * Line)));
            if (small.Count > max) { small = small[..max]; small[^1] = Shorten(small[^1].TrimEnd('…') + " …", w, 24, weight); }
            return (small, 24);
        }

        string Shorten(string text, float room, float px, int weight)
        {
            if (Width(text, px, weight) <= room) return text;
            var letters = System.Globalization.StringInfo.GetTextElementEnumerator(text);
            var kept = "";
            while (letters.MoveNext() && Width(kept + letters.GetTextElement() + "…", px, weight) <= room) kept += letters.GetTextElement();
            return kept.TrimEnd() + "…";
        }

        void DrawText(Element el)
        {
            var text = el.Uppercase == true ? el.Text!.ToUpperInvariant() : el.Text!;
            if (text == "") return;
            var box = Box(el);
            var pad = el.Fill is null ? 0f : 24f;
            var color = Color(el.Color!);
            if (el.Fill is not null)
            {
                using var fill = Fill(Color(el.Fill));
                Round(box, el.Radius!.Value, fill);
                color = Palette.Readable(color, Color(el.Fill));
            }
            else color = Palette.Readable(color, Under(box));
            var weight = el.Weight!.Value;
            var (lines, px) = Fit(text, box.Width - pad * 2, box.Height, (float)el.Size!, weight);
            var height = lines.Count * px * Line;
            var top = el.Valign == "bottom" ? box.Bottom - height : el.Valign == "middle" ? box.MidY - height / 2 : box.Top;
            for (var i = 0; i < lines.Count; i++)
            {
                var width = Width(lines[i], px, weight);
                var x = el.Align == "center" ? box.MidX - width / 2 : el.Align == "right" ? box.Right - pad - width : box.Left + pad;
                Write(lines[i], x, top + (i + 0.5f) * px * Line, px, weight, color);
            }
        }

        void DrawBrand(Element el, BrandLook brand)
        {
            using var logo = el.ShowLogo == true && brand.Logo is not null ? SKBitmap.Decode(brand.Logo) : null;
            var box = Box(el);
            float badge = Math.Min(box.Height, 130), gap = badge * 0.2f, px = badge * 0.375f, top = box.MidY - badge / 2;
            var name = el.ShowName == true && brand.Name != "" ? Shorten(brand.Name, box.Width - (logo is null ? 0 : badge + gap), px, 700) : "";
            if (logo is null && name == "") return;
            var nameWidth = name == "" ? 0 : Width(name, px, 700);
            var total = (logo is null ? 0 : badge) + (logo is not null && name != "" ? gap : 0) + nameWidth;
            var x = el.Align == "center" ? box.MidX - total / 2 : el.Align == "right" ? box.Right - total : box.Left;
            var color = Palette.InkOn(Under(SKRect.Create(x, top, total, badge)));
            if (logo is not null)
            {
                // A white badge keeps any logo visible on any background.
                using var white = Fill(SKColors.White);
                white.ImageFilter = SKImageFilter.CreateDropShadow(0, 4, 7, 7, new SKColor(0, 0, 0, 46));
                Round(SKRect.Create(x, top, badge, badge), badge * 0.21, white);
                var ratio = Math.Min(badge * 0.75f / logo.Width, badge * 0.75f / logo.Height);
                float w = logo.Width * ratio, h = logo.Height * ratio;
                using var image = SKImage.FromBitmap(logo);
                canvas.DrawImage(image, SKRect.Create(x + (badge - w) / 2, top + (badge - h) / 2, w, h), new SKSamplingOptions(SKFilterMode.Linear, SKMipmapMode.Linear));
                x += badge + gap;
            }
            if (name != "") Write(name, x, top + badge / 2, px, 700, color);
        }

        public void Dispose()
        {
            foreach (var shaper in shapers.Values) shaper.Dispose();
            foreach (var picture in pictures.Values) picture.Dispose();
            canvas.Dispose();
            bitmap.Dispose();
        }
    }
}

/// <summary>Checks an uploaded picture by decoding it, and stores our own fresh copy: no hidden data, no odd formats.</summary>
public static class PictureCheck
{
    public const int MaxUpload = 8 * 1024 * 1024;

    // A large picture takes much memory while it is open, so only a few are open at once.
    static readonly SemaphoreSlim Turn = new(3);

    public static async Task<(byte[] Bytes, string ContentType, int Width, int Height)> CleanInTurn(byte[] input, bool keepTransparency)
    {
        await Turn.WaitAsync();
        try { return await Task.Run(() => Clean(input, keepTransparency)); }
        finally { Turn.Release(); }
    }

    public static (byte[] Bytes, string ContentType, int Width, int Height) Clean(byte[] input, bool keepTransparency)
    {
        if (input.Length is 0 or > MaxUpload) throw ApiException.Bad("The picture must be between 1 byte and 8 MB.");
        using var data = SKData.CreateCopy(input);
        using var codec = SKCodec.Create(data);
        if (codec is null || codec.EncodedFormat is not (SKEncodedImageFormat.Png or SKEncodedImageFormat.Jpeg or SKEncodedImageFormat.Webp)) throw ApiException.Bad("The picture must be a PNG, JPEG or WebP file.");
        // Looked at before decoding: a tiny file can claim to be a picture of billions of pixels.
        if ((long)codec.Info.Width * codec.Info.Height > 40_000_000) throw ApiException.Bad("The picture has too many pixels (40 million at most).");
        using var decoded = SKBitmap.Decode(codec) ?? throw ApiException.Bad("The picture could not be read.");
        using var upright = Upright(decoded, codec.EncodedOrigin);
        // As large as a design can show it: a logo 512 on its long side, a photo 1080 (the canvas) on its short side.
        double wide = Math.Max(upright.Width, upright.Height), narrow = Math.Min(upright.Width, upright.Height);
        var ratio = Math.Min(1.0, keepTransparency ? 512 / wide : Math.Min(1080 / narrow, 1920 / wide));
        var info = new SKImageInfo(Math.Max(1, (int)(upright.Width * ratio)), Math.Max(1, (int)(upright.Height * ratio)), SKColorType.Rgba8888, SKAlphaType.Premul);
        using var surface = SKSurface.Create(info);
        surface.Canvas.Clear(keepTransparency ? SKColors.Transparent : SKColors.White);
        using var image = SKImage.FromBitmap(upright);
        surface.Canvas.DrawImage(image, SKRect.Create(info.Width, info.Height), new SKSamplingOptions(SKFilterMode.Linear, SKMipmapMode.Linear));
        using var result = surface.Snapshot();
        // WebP is smaller than PNG and JPEG at the same quality; 100 means lossless. The networks never get this file: they get the finished JPEG.
        using var encoded = result.Encode(SKEncodedImageFormat.Webp, keepTransparency ? 100 : 86);
        return (encoded.ToArray(), "image/webp", info.Width, info.Height);
    }

    // Phones store photos sideways with a note saying how to turn them. The note is dropped, so turn the picture itself.
    static SKBitmap Upright(SKBitmap source, SKEncodedOrigin origin)
    {
        var degrees = origin switch { SKEncodedOrigin.RightTop => 90, SKEncodedOrigin.BottomRight => 180, SKEncodedOrigin.LeftBottom => 270, _ => 0 };
        if (degrees == 0) return source.Copy();
        var side = degrees is 90 or 270;
        var turned = new SKBitmap(side ? source.Height : source.Width, side ? source.Width : source.Height);
        using var canvas = new SKCanvas(turned);
        canvas.Translate(turned.Width / 2f, turned.Height / 2f);
        canvas.RotateDegrees(degrees);
        canvas.DrawBitmap(source, -source.Width / 2f, -source.Height / 2f, new SKSamplingOptions(SKFilterMode.Linear));
        return turned;
    }
}
