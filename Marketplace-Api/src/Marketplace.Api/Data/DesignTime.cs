using Marketplace.Api.Security;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Design;

namespace Marketplace.Api.Data;

/// <summary>Lets `dotnet ef migrations add` run without a database or secrets.</summary>
public sealed class DesignTime : IDesignTimeDbContextFactory<MarketplaceDb>
{
    public MarketplaceDb CreateDbContext(string[] args) => new(new DbContextOptionsBuilder<MarketplaceDb>().UseSqlServer("Server=unused").Options, new Caller());
}
