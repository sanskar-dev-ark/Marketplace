using Marketplace.Api.Security;
using Microsoft.EntityFrameworkCore;

namespace Marketplace.Api.Data;

/// <summary>Deletes what nothing needs any more, a few times a day, so the database holds only what is used.</summary>
public sealed class Cleaner(IServiceScopeFactory scopes, Settings settings, ILogger<Cleaner> log) : BackgroundService
{
    protected override async Task ExecuteAsync(CancellationToken stop)
    {
        if (!settings.RunScheduler) return;
        while (!stop.IsCancellationRequested)
        {
            await Task.Delay(TimeSpan.FromHours(6), stop);
            try { await Run(stop); }
            catch (Exception e) when (!stop.IsCancellationRequested) { log.LogError(e, "Cleaning failed"); }
        }
    }

    public async Task Run(CancellationToken cancel = default)
    {
        using var scope = scopes.CreateScope();
        var db = scope.ServiceProvider.GetRequiredService<MarketplaceDb>();
        var now = DateTime.UtcNow;
        var (attempts, usage, audit, pictures) = (now.AddHours(-1), DateOnly.FromDateTime(now).AddDays(-62), now.AddDays(-settings.KeepAuditDays), now.AddDays(-settings.KeepUnusedPicturesDays));
        await db.ConnectAttempts.IgnoreQueryFilters().Where(a => a.CreatedAt < attempts).ExecuteDeleteAsync(cancel);
        await db.AiUsage.Where(u => u.Day < usage).ExecuteDeleteAsync(cancel); // the usage report goes back 62 days
        if (settings.KeepAuditDays > 0) await db.Audit.Where(a => a.At < audit).ExecuteDeleteAsync(cancel);
        if (settings.KeepUnusedPicturesDays <= 0) return;
        // Checked and deleted in one statement, a few at a time so nobody has to wait long. The picture's bytes go with it.
        while (await db.Database.ExecuteSqlAsync($"""
            DELETE TOP (100) m FROM Media m WHERE m.CreatedAt < {pictures}
                AND NOT EXISTS (SELECT 1 FROM Users u WHERE u.LogoMediaId = m.Id)
                AND NOT EXISTS (SELECT 1 FROM BrandKits b WHERE b.LogoMediaId = m.Id)
                AND NOT EXISTS (SELECT 1 FROM Posts p WHERE p.ImageMediaId = m.Id)
                AND NOT EXISTS (SELECT 1 FROM Templates t WHERE t.ClientId = m.ClientId AND t.DesignJson LIKE CONCAT('%"media:', m.Id, '"%'))
                AND NOT EXISTS (SELECT 1 FROM Posts p WHERE p.ClientId = m.ClientId AND (m.UserId IS NULL OR p.UserId = m.UserId) AND p.DesignJson LIKE CONCAT('%"media:', m.Id, '"%'))
            """, cancel) == 100) { }
    }
}
