using System.Net;
using System.Security.Cryptography;
using Marketplace.Api;
using Marketplace.Api.Designs;
using Marketplace.Api.Security;
using SkiaSharp;

namespace Marketplace.Tests;

public class UnitTests
{
    static Settings Good() => new() { PublicUrl = "https://api.example.com", OwnerKey = new('k', 40), SigningKey = Convert.ToBase64String(RandomNumberGenerator.GetBytes(48)), EncryptionKey = Convert.ToBase64String(RandomNumberGenerator.GetBytes(32)) };

    [Theory]
    [InlineData("8.8.8.8", true), InlineData("2606:4700::1111", true)]
    [InlineData("127.0.0.1", false), InlineData("10.1.2.3", false), InlineData("172.20.0.1", false), InlineData("192.168.1.1", false), InlineData("169.254.169.254", false), InlineData("100.64.0.1", false), InlineData("0.0.0.0", false)]
    [InlineData("::1", false), InlineData("fd00::1", false), InlineData("fe80::1", false), InlineData("::ffff:127.0.0.1", false), InlineData("2002:7f00:1::", false), InlineData("64:ff9b::7f00:1", false)]
    public void Only_public_addresses_are_called(string address, bool ok) => Assert.Equal(ok, SafeHttp.IsPublic(IPAddress.Parse(address)));

    [Fact]
    public async Task Inner_addresses_are_refused_whatever_they_are_called()
    {
        using var http = new SafeHttp(Good());
        foreach (var url in new[] { "https://localhost/", "https://127.0.0.1/", "https://169.254.169.254/latest", "https://2130706433/", "https://[::1]/" })
            Assert.Equal("fetch_failed", (await Assert.ThrowsAsync<ApiException>(() => http.Get(url, "logoUrl", 1000))).Code);
        foreach (var url in new[] { "http://example.com/", "file:///etc/passwd", "https://user:pass@example.com/", "nonsense" })
            Assert.Equal(400, (await Assert.ThrowsAsync<ApiException>(() => http.Get(url, "logoUrl", 1000))).Status);
    }

    [Fact]
    public void Will_not_start_in_production_with_weak_settings()
    {
        Good().Check(true);
        foreach (var spoil in new Action<Settings>[] { s => s.OwnerKey = "short", s => s.SigningKey = "", s => s.EncryptionKey = "abc", s => s.SigningKey = s.EncryptionKey, s => s.PublicUrl = "http://x", s => s.AllowPrivateAddresses = true, s => s.Social.FakeBase = "http://x", s => s.OpenAi.BaseUrl = "http://x" })
        {
            var s = Good();
            spoil(s);
            Assert.Throws<InvalidOperationException>(() => s.Check(true));
        }
    }

    [Fact]
    public void Encrypted_logins_cannot_be_moved_or_changed()
    {
        var vault = new Vault(Good());
        var (me, other) = ("connection:1:x", "connection:2:x");
        var box = vault.Seal("token", me);
        Assert.Equal("token", vault.Open(box, me));
        Assert.ThrowsAny<CryptographicException>(() => vault.Open(box, other));
        var bytes = Convert.FromBase64String(box[3..]);
        bytes[^1] ^= 1;
        Assert.ThrowsAny<CryptographicException>(() => vault.Open("v1." + Convert.ToBase64String(bytes), me));
    }

    [Fact]
    public void Uploads_are_remade_and_giants_refused()
    {
        var (bytes, type, w, h) = PictureCheck.Clean([.. TestPictures.Jpeg(3200, 1600), .. "<script>hidden</script>"u8], false);
        Assert.Equal(("image/webp", 1920, 960), (type, w, h));
        Assert.DoesNotContain("hidden", System.Text.Encoding.Latin1.GetString(bytes));
        // A PNG header that claims 60000 x 60000 pixels.
        var png = TestPictures.Png(10, 10);
        (png[18], png[19], png[22], png[23]) = (0xEA, 0x60, 0xEA, 0x60);
        var crc = System.IO.Hashing.Crc32.HashToUInt32(png.AsSpan(12, 17));
        System.Buffers.Binary.BinaryPrimitives.WriteUInt32BigEndian(png.AsSpan(29), crc);
        Assert.Throws<ApiException>(() => PictureCheck.Clean(png, false));
    }

    [Fact]
    public void Text_is_readable_in_any_brand_and_in_indian_scripts()
    {
        var look = new BrandLook("सूर्योदय बेकरी", "#FFEE00", "#FFFFFF", TestPictures.Png(300, 100));
        var design = DesignRules.Normalize(new()
        {
            Background = new() { Type = "solid", Color = "primary" },
            Elements =
            [
                new() { Type = "text", Role = "headline", Text = "मुफ़्त नेत्र जाँच शिविर", X = 64, Y = 64, W = 900, H = 260, Color = "white" },
                new() { Type = "text", Role = "subline", Text = "મફત આંખની તપાસ this Sunday", X = 64, Y = 400, W = 900, H = 160, Color = "white" },
                new() { Type = "shape", Shape = "cross", X = 800, Y = 600, W = 200, H = 200, Color = "secondary", Opacity = 0.5 },
                new() { Type = "brand", X = 64, Y = 900, W = 800, H = 120 }
            ]
        });
        var jpeg = new Renderer().Render(design, look, new Dictionary<int, byte[]>());
        if (Environment.GetEnvironmentVariable("KEEP_PICTURE") is { } path) File.WriteAllBytes(path, jpeg);
        using var picture = SKBitmap.Decode(jpeg);
        Assert.Equal((1080, 1080), (picture.Width, picture.Height));
        int Dark(int top, int bottom) { var n = 0; for (var y = top; y < bottom; y += 2) for (var x = 64; x < 964; x += 2) if (picture.GetPixel(x, y).Green < 90) n++; return n; }
        Assert.True(Dark(64, 324) > 1000 && Dark(400, 560) > 1000); // white on yellow was turned dark
        Assert.True(Palette.Contrast(Palette.Readable(SKColors.White, SKColor.Parse("#FFEE00")), SKColor.Parse("#FFEE00")) > 4.5);
    }

    [Fact]
    public void Combined_parts_never_overlap()
    {
        Design With(string role, double y) => DesignRules.Normalize(new() { Elements = [new() { Type = role == "brand" ? "brand" : "text", Role = role, Text = role, X = 64, Y = y, W = 900, H = 260 }] });
        var picks = new[] { "badge", "headline", "subline", "detail", "cta", "brand" }.ToDictionary(r => r, r => With(r, r == "badge" ? 700 : 300));
        var boxes = DesignRules.Combine(picks).Elements.OrderBy(e => e.Y).ToList();
        Assert.Equal("badge", boxes[0].Role);
        Assert.Equal(6, boxes.Count);
        for (var i = 1; i < boxes.Count; i++) Assert.True(boxes[i - 1].Y + boxes[i - 1].H <= boxes[i].Y, $"{boxes[i - 1].Role} runs into {boxes[i].Role}");
        Assert.True(boxes[^1].Y + boxes[^1].H <= 1080);
    }
}
