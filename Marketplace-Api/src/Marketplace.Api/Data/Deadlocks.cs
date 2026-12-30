using Microsoft.Data.SqlClient;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Storage;

namespace Marketplace.Api.Data;

/// <summary>When two requests wait for each other, SQL Server cancels one and undoes all it did. That one is simply run again.
/// Nothing else is repeated: after a lost connection, for example, the work may have been saved already.</summary>
public sealed class DeadlockRetry(ExecutionStrategyDependencies dependencies) : ExecutionStrategy(dependencies, 6, TimeSpan.FromSeconds(2))
{
    protected override bool ShouldRetryOn(Exception exception) => exception is SqlException { Number: 1205 };
}

public static class Transactions
{
    /// <summary>Does all of `work` or nothing. It may run more than once, so it must not rely on what an earlier run changed in memory.</summary>
    public static Task InTransaction(this MarketplaceDb db, Func<Task> work, CancellationToken cancel = default) => db.Database.CreateExecutionStrategy().ExecuteAsync(async () =>
    {
        await using var transaction = await db.Database.BeginTransactionAsync(cancel);
        await work();
        await transaction.CommitAsync(cancel);
    });

    /// <summary>For changes that lock rows in several tables: they take turns, until the end of the transaction. Noticing a deadlock takes SQL Server seconds; a turn takes milliseconds.</summary>
    public static Task TakeTurns(this MarketplaceDb db) => db.Database.ExecuteSqlAsync($"EXEC sp_getapplock @Resource = 'people', @LockMode = 'Exclusive', @LockTimeout = 15000");
}
