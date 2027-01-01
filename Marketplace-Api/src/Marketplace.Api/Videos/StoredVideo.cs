using Marketplace.Api.Data;
using Microsoft.EntityFrameworkCore;

namespace Marketplace.Api.Videos;

/// <summary>A video in the database, read a piece at a time: a player asks for small parts of it, and a network gets it as it is
/// read, so a whole video is never held in memory. Ids are checked before one is opened.</summary>
public sealed class StoredVideo(MarketplaceDb db, int mediaId, long length) : Stream
{
    const int Piece = 1024 * 1024;
    byte[] piece = [];
    long from, at;

    public static async Task<StoredVideo?> Open(MarketplaceDb db, int mediaId)
    {
        var length = await db.Database.SqlQuery<long?>($"SELECT CAST(DATALENGTH(c.Bytes) AS bigint) AS Value FROM MediaContent c JOIN Media m ON m.Id = c.MediaId WHERE m.Id = {mediaId} AND m.ContentType = 'video/mp4'").SingleOrDefaultAsync();
        return length is { } known ? new(db, mediaId, known) : null;
    }

    public override async ValueTask<int> ReadAsync(Memory<byte> buffer, CancellationToken cancel = default)
    {
        if (at >= length || buffer.Length == 0) return 0;
        if (at < from || at >= from + piece.Length)
        {
            var start = at + 1; // SQL counts from 1
            piece = await db.Database.SqlQuery<byte[]>($"SELECT SUBSTRING(Bytes, {start}, {Piece}) AS Value FROM MediaContent WHERE MediaId = {mediaId}").SingleOrDefaultAsync(cancel) ?? [];
            from = at;
            if (piece.Length == 0) throw new IOException("The video was deleted while it was read.");
        }
        var count = (int)Math.Min(buffer.Length, from + piece.Length - at);
        piece.AsMemory((int)(at - from), count).CopyTo(buffer);
        at += count;
        return count;
    }

    public override Task<int> ReadAsync(byte[] buffer, int offset, int count, CancellationToken cancel) => ReadAsync(buffer.AsMemory(offset, count), cancel).AsTask();
    public override int Read(byte[] buffer, int offset, int count) => throw new NotSupportedException("Use ReadAsync.");
    public override long Seek(long offset, SeekOrigin origin) => Position = origin switch { SeekOrigin.Begin => offset, SeekOrigin.Current => at + offset, _ => length + offset };
    public override long Position { get => at; set => at = value >= 0 ? value : throw new IOException("Before the beginning."); }
    public override long Length => length;
    public override bool CanRead => true;
    public override bool CanSeek => true;
    public override bool CanWrite => false;
    public override void Flush() { }
    public override void SetLength(long value) => throw new NotSupportedException();
    public override void Write(byte[] buffer, int offset, int count) => throw new NotSupportedException();
}
