using System.Buffers.Binary;
using System.Text;

namespace Marketplace.Api.Videos;

/// <summary>Looks inside an MP4 before it is kept, so that a file a network would refuse is refused here, with a reason. Only the
/// index of the file is read; nothing is decoded. The rules are the strictest of Facebook, Instagram and LinkedIn: one plain MP4 with
/// its index first, H.264 pictures, AAC sound or none.</summary>
public static class VideoCheck
{
    const int Shortest = 3, Longest = 600, Least = 240, Most = 1920;
    static ApiException Wrong(string message) => ApiException.Bad(message, "video_not_supported");

    public static (int Width, int Height, double Seconds) Look(ReadOnlySpan<byte> file)
    {
        var broken = Wrong("The video could not be read. It must be an MP4 file.");
        try
        {
            if (file.Length < 16 || Name(file, 4) != "ftyp") throw broken;
            var index = Find(file, "moov");
            if (index.IsEmpty) throw broken;
            var data = Position(file, "mdat");
            if (data < 0) throw broken;
            if (Position(file, "moof") >= 0 || Position(index, "mvex") >= 0 || Position(file, "moov") > data) throw Wrong("The video must be a plain MP4 with its index at the front (\"fast start\"), not in fragments.");
            var (width, height) = (0, 0);
            for (var at = 0; Next(index, ref at, out var name, out var content);)
            {
                if (name != "trak") continue;
                var track = index[content];
                var media = Find(track, "mdia");
                var kind = Name(Find(media, "hdlr"), 8);
                var codec = Name(Find(Find(Find(media, "minf"), "stbl"), "stsd"), 12);
                if (kind == "vide")
                {
                    if (width > 0) throw Wrong("The video has more than one picture track.");
                    if (codec is not ("avc1" or "avc3")) throw Wrong("The pictures of the video must be H.264.");
                    var head = Find(track, "tkhd");
                    (width, height) = (BinaryPrimitives.ReadUInt16BigEndian(head[^8..]), BinaryPrimitives.ReadUInt16BigEndian(head[^4..]));
                }
                else if (kind == "soun" && codec != "mp4a") throw Wrong("The sound of the video must be AAC.");
            }
            if (width == 0) throw Wrong("The file has no pictures.");
            if (Math.Min(width, height) < Least || Math.Max(width, height) > Most) throw Wrong($"The sides of the video must be {Least} to {Most} pixels.");
            var clock = Find(index, "mvhd");
            var wide = clock[0] == 1;
            double scale = BinaryPrimitives.ReadUInt32BigEndian(clock[(wide ? 20 : 12)..]), ticks = wide ? BinaryPrimitives.ReadUInt64BigEndian(clock[24..]) : BinaryPrimitives.ReadUInt32BigEndian(clock[16..]);
            var seconds = scale > 0 ? ticks / scale : 0;
            if (seconds is not (>= Shortest and <= Longest)) throw Wrong($"The video must last {Shortest} seconds to {Longest / 60} minutes.");
            return (width, height, seconds);
        }
        catch (ArgumentOutOfRangeException) { throw broken; }
        catch (IndexOutOfRangeException) { throw broken; }
    }

    static string Name(ReadOnlySpan<byte> data, int at) => Encoding.Latin1.GetString(data.Slice(at, 4));

    /// <summary>The box at `at` in a list of boxes, and where the next one begins. False at the end, or if it is damaged.</summary>
    static bool Next(ReadOnlySpan<byte> list, ref int at, out string name, out Range content)
    {
        (name, content) = ("", default);
        var rest = list[at..];
        if (rest.Length < 8) return false;
        ulong size = BinaryPrimitives.ReadUInt32BigEndian(rest);
        var head = 8;
        if (size == 1) (size, head) = (BinaryPrimitives.ReadUInt64BigEndian(rest[8..]), 16);
        else if (size == 0) size = (ulong)rest.Length;
        if (size < (ulong)head || size > (ulong)rest.Length) return false;
        name = Name(rest, 4);
        content = (at + head)..(at + (int)size);
        at += (int)size;
        return true;
    }

    static ReadOnlySpan<byte> Find(ReadOnlySpan<byte> list, string wanted)
    {
        for (var at = 0; Next(list, ref at, out var name, out var content);) if (name == wanted) return list[content];
        return default;
    }

    static int Position(ReadOnlySpan<byte> list, string wanted)
    {
        for (int at = 0, start = 0; Next(list, ref at, out var name, out _); start = at) if (name == wanted) return start;
        return -1;
    }
}
