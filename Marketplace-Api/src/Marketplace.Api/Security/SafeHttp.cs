using System.Net;
using System.Net.Sockets;

namespace Marketplace.Api.Security;

/// <summary>Fetches addresses that client apps give us (profile and logo). They could point at our own network or at a
/// cloud provider's internal address, so only public addresses over https are allowed. The check is made on the address
/// actually connected to, which also stops a name that changes its answer between check and use.</summary>
public sealed class SafeHttp(Settings settings) : IDisposable
{
    readonly HttpClient http = new(new SocketsHttpHandler
    {
        AllowAutoRedirect = false, UseCookies = false, UseProxy = false, ConnectTimeout = TimeSpan.FromSeconds(5), PooledConnectionLifetime = TimeSpan.FromMinutes(2),
        ConnectCallback = async (context, cancel) =>
        {
            var addresses = await Dns.GetHostAddressesAsync(context.DnsEndPoint.Host, cancel);
            var target = addresses.FirstOrDefault(a => settings.AllowPrivateAddresses || IsPublic(a)) ?? throw new HttpRequestException("That address is not on the public internet.");
            var socket = new Socket(target.AddressFamily, SocketType.Stream, ProtocolType.Tcp) { NoDelay = true };
            try { await socket.ConnectAsync(target, context.DnsEndPoint.Port, cancel); return new NetworkStream(socket, true); }
            catch { socket.Dispose(); throw; }
        }
    }) { Timeout = TimeSpan.FromSeconds(15) };

    public void CheckAddress(string url, string field)
    {
        if (!Uri.TryCreate(url, UriKind.Absolute, out var uri) || uri.UserInfo != "" || !(uri.Scheme == "https" || (settings.AllowPrivateAddresses && uri.Scheme == "http")))
            throw ApiException.Bad($"\"{field}\" must be an https:// address.");
    }

    public async Task<byte[]> Get(string url, string field, int maxBytes, (string Name, string Value)? header = null, CancellationToken cancel = default)
    {
        CheckAddress(url, field);
        using var request = new HttpRequestMessage(HttpMethod.Get, url);
        if (header is { Name: not "" } h) request.Headers.TryAddWithoutValidation(h.Name, h.Value);
        try
        {
            using var response = await http.SendAsync(request, HttpCompletionOption.ResponseHeadersRead, cancel);
            if (!response.IsSuccessStatusCode) throw new ApiException(502, "fetch_failed", $"The address for \"{field}\" answered with {(int)response.StatusCode}.");
            await using var body = await response.Content.ReadAsStreamAsync(cancel);
            using var copy = new MemoryStream();
            var buffer = new byte[81920];
            for (int read; (read = await body.ReadAsync(buffer, cancel)) > 0;)
            {
                if (copy.Length + read > maxBytes) throw new ApiException(502, "fetch_failed", $"The answer for \"{field}\" is too large.");
                copy.Write(buffer, 0, read);
            }
            return copy.ToArray();
        }
        catch (Exception e) when (e is HttpRequestException or IOException or TaskCanceledException && !cancel.IsCancellationRequested)
        {
            throw new ApiException(502, "fetch_failed", $"The address for \"{field}\" could not be reached.");
        }
    }

    public static bool IsPublic(IPAddress address)
    {
        if (address.IsIPv4MappedToIPv6) address = address.MapToIPv4();
        var b = address.GetAddressBytes();
        if (address.AddressFamily == AddressFamily.InterNetwork)
            return !(b[0] is 0 or 10 or 127 or >= 224 || (b[0] == 100 && b[1] is >= 64 and < 128) || (b[0] == 169 && b[1] == 254) || (b[0] == 172 && b[1] is >= 16 and < 32)
                || (b[0] == 192 && b[1] == 168) || (b[0] == 192 && b[1] == 0 && b[2] is 0 or 2) || (b[0] == 198 && b[1] is 18 or 19) || (b[0] == 198 && b[1] == 51 && b[2] == 100) || (b[0] == 203 && b[1] == 0 && b[2] == 113));
        // Only ordinary internet addresses (2000::/3), without the ranges that wrap an IPv4 address (6to4, Teredo).
        return (b[0] & 0xE0) == 0x20 && !(b[0] == 0x20 && b[1] == 0x02) && !(b[0] == 0x20 && b[1] == 0x01 && b[2] == 0 && b[3] == 0);
    }

    public void Dispose() => http.Dispose();
}
