using System.Security.Cryptography;
using System.Text;

namespace Marketplace.Api.Security;

/// <summary>Encrypts secrets we must be able to read back (AES-256-GCM). `owner` is bound in, so an encrypted value
/// copied onto another person's row cannot be opened.</summary>
public sealed class Vault(Settings settings)
{
    const int Nonce = 12, Tag = 16;
    readonly byte[] key = settings.EncryptionBytes;

    public string Seal(string plain, string owner)
    {
        var data = Encoding.UTF8.GetBytes(plain);
        var blob = new byte[Nonce + Tag + data.Length];
        RandomNumberGenerator.Fill(blob.AsSpan(0, Nonce));
        using var aes = new AesGcm(key, Tag);
        aes.Encrypt(blob.AsSpan(0, Nonce), data, blob.AsSpan(Nonce + Tag), blob.AsSpan(Nonce, Tag), Encoding.UTF8.GetBytes(owner));
        return "v1." + Convert.ToBase64String(blob);
    }

    public string Open(string sealedValue, string owner)
    {
        if (!sealedValue.StartsWith("v1.")) throw new CryptographicException("Unknown format");
        var blob = Convert.FromBase64String(sealedValue[3..]);
        var data = new byte[blob.Length - Nonce - Tag];
        using var aes = new AesGcm(key, Tag);
        aes.Decrypt(blob.AsSpan(0, Nonce), blob.AsSpan(Nonce + Tag), blob.AsSpan(Nonce, Tag), data, Encoding.UTF8.GetBytes(owner));
        return Encoding.UTF8.GetString(data);
    }
}

/// <summary>Links to one picture that work for a limited time without a token, for &lt;img&gt; tags and the social networks.</summary>
public sealed class PictureLinks(Settings settings)
{
    readonly byte[] key = HMACSHA256.HashData(settings.SigningBytes, "picture-links"u8);

    public string For(int mediaId, TimeSpan life, string ending = "jpg")
    {
        // Rounded up to the hour, so repeated calls give the same link and browsers can cache the picture.
        var until = (DateTimeOffset.UtcNow.Add(life).ToUnixTimeSeconds() / 3600 + 1) * 3600;
        return $"{settings.PublicUrl.TrimEnd('/')}/media/{mediaId}.{ending}?until={until}&sig={Sign($"media|{mediaId}|{until}")}";
    }

    public bool Valid(int mediaId, long until, string signature) =>
        until > DateTimeOffset.UtcNow.ToUnixTimeSeconds()
        && CryptographicOperations.FixedTimeEquals(Encoding.ASCII.GetBytes(Sign($"media|{mediaId}|{until}")), Encoding.ASCII.GetBytes(signature));

    /// <summary>A template drawn in one brand kit. The version is in the link, so an edited template gets a new one.</summary>
    public string Preview(int templateId, int kitId, byte[] version)
    {
        var until = (DateTimeOffset.UtcNow.AddHours(12).ToUnixTimeSeconds() / 3600 + 1) * 3600;
        var v = Convert.ToHexStringLower(version);
        return $"{settings.PublicUrl.TrimEnd('/')}/previews/{templateId}/{kitId}.jpg?v={v}&until={until}&sig={Sign($"preview|{templateId}|{kitId}|{v}|{until}")}";
    }

    public bool ValidPreview(int templateId, int kitId, string v, long until, string signature) =>
        until > DateTimeOffset.UtcNow.ToUnixTimeSeconds()
        && CryptographicOperations.FixedTimeEquals(Encoding.ASCII.GetBytes(Sign($"preview|{templateId}|{kitId}|{v}|{until}")), Encoding.ASCII.GetBytes(signature));

    string Sign(string what) => Convert.ToHexStringLower(HMACSHA256.HashData(key, Encoding.UTF8.GetBytes(what)));
}
