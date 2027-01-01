using System.Linq.Expressions;
using System.Text.Json;
using Marketplace.Api.Security;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Storage.ValueConversion;

namespace Marketplace.Api.Data;

public class MarketplaceDb(DbContextOptions<MarketplaceDb> options, Caller caller) : DbContext(options)
{
    public DbSet<ClientApp> Clients => Set<ClientApp>();
    public DbSet<ApiKey> ApiKeys => Set<ApiKey>();
    public DbSet<EndUser> Users => Set<EndUser>();
    public DbSet<BrandKit> BrandKits => Set<BrandKit>();
    public DbSet<Audience> Audiences => Set<Audience>();
    public DbSet<Template> Templates => Set<Template>();
    public DbSet<Media> Media => Set<Media>();
    public DbSet<Connection> Connections => Set<Connection>();
    public DbSet<ConnectAttempt> ConnectAttempts => Set<ConnectAttempt>();
    public DbSet<Post> Posts => Set<Post>();
    public DbSet<PostResult> PostResults => Set<PostResult>();
    public DbSet<AiUsage> AiUsage => Set<AiUsage>();
    public DbSet<AuditEntry> Audit => Set<AuditEntry>();

    // Read by the query filters each time a query runs. No caller: the filter matches nothing.
    int TenantId => caller.ClientId;

    protected override void OnModelCreating(ModelBuilder model)
    {
        foreach (var type in model.Model.GetEntityTypes().Where(t => typeof(IOwnedByClient).IsAssignableFrom(t.ClrType)).Select(t => t.ClrType).ToList())
        {
            var row = Expression.Parameter(type, "row");
            var same = Expression.Equal(Expression.Property(row, nameof(IOwnedByClient.ClientId)), Expression.Property(Expression.Constant(this), nameof(TenantId)));
            model.Entity(type).HasQueryFilter(Expression.Lambda(same, row));
            model.Entity(type).HasOne(typeof(ClientApp)).WithMany().HasForeignKey(nameof(IOwnedByClient.ClientId)).OnDelete(DeleteBehavior.Restrict);
        }
        model.Entity<Media>().HasOne(m => m.Content).WithOne().HasForeignKey<MediaContent>(c => c.MediaId).OnDelete(DeleteBehavior.Cascade);
        model.Entity<Post>().HasMany(p => p.Results).WithOne().HasForeignKey(r => r.PostId).OnDelete(DeleteBehavior.Cascade);
        model.Entity<Template>().HasOne(t => t.Audience).WithMany().HasForeignKey(t => t.AudienceId).OnDelete(DeleteBehavior.Restrict);
        model.Entity<BrandKit>().HasOne<Audience>().WithMany().HasForeignKey(b => b.AudienceId).OnDelete(DeleteBehavior.Restrict);
        model.Entity<BrandKit>().HasOne<EndUser>().WithMany().HasForeignKey(b => b.UserId).OnDelete(DeleteBehavior.Restrict);
        model.Entity<Connection>().HasOne<EndUser>().WithMany().HasForeignKey(c => c.UserId).OnDelete(DeleteBehavior.Restrict);
        model.Entity<Media>().HasOne<EndUser>().WithMany().HasForeignKey(m => m.UserId).OnDelete(DeleteBehavior.Restrict);
        model.Entity<ConnectAttempt>().HasOne<EndUser>().WithMany().HasForeignKey(a => a.UserId).OnDelete(DeleteBehavior.Restrict);
        model.Entity<Post>().HasOne<EndUser>().WithMany().HasForeignKey(p => p.UserId).OnDelete(DeleteBehavior.Restrict);
        model.Entity<BrandKit>().HasIndex(b => b.UserId).IsUnique().HasFilter("[IsDefault] = 1").HasDatabaseName("IX_BrandKits_OneDefault");
        model.Entity<BrandKit>().HasOne<Media>().WithMany().HasForeignKey(b => b.LogoMediaId).OnDelete(DeleteBehavior.Restrict);
        model.Entity<EndUser>().HasOne(u => u.Logo).WithMany().HasForeignKey(u => u.LogoMediaId).OnDelete(DeleteBehavior.Restrict);
        model.Entity<Post>().HasOne(p => p.Image).WithMany().HasForeignKey(p => p.ImageMediaId).OnDelete(DeleteBehavior.Restrict);
        model.Entity<Post>().HasOne(p => p.Video).WithMany().HasForeignKey(p => p.VideoMediaId).OnDelete(DeleteBehavior.Restrict);

        // Always exactly this long.
        foreach (var color in new[] { nameof(BrandKit.PrimaryColor), nameof(BrandKit.SecondaryColor) }) model.Entity<BrandKit>().Property(color).IsFixedLength();
        model.Entity<ApiKey>().Property(k => k.SecretHash).IsFixedLength();
        model.Entity<ConnectAttempt>().Property(a => a.StateHash).IsFixedLength();

        // SQL Server only takes a size up to 8,000 bytes on the column itself. Larger ones are "max" with the limit as a rule.
        void Limited<T>(string column, string type, int limit) where T : class
        {
            model.Entity<T>().Property(column).HasColumnType(type).IsUnicode(false);
            model.Entity<T>().ToTable(t => t.HasCheckConstraint($"CK_{model.Entity<T>().Metadata.GetTableName()}_{column}_Size", $"DATALENGTH([{column}]) <= {limit}"));
        }
        Limited<Template>(nameof(Template.DesignJson), "varchar(max)", Limits.Design);
        Limited<Post>(nameof(Post.DesignJson), "varchar(max)", Limits.Design);
        Limited<Connection>(nameof(Connection.PlacesEncrypted), "varchar(max)", Limits.Places);
        Limited<MediaContent>(nameof(MediaContent.Bytes), "varbinary(max)", Limits.Video);

        void OnlyValuesOf<T, TEnum>(string column) where T : class where TEnum : struct, Enum =>
            model.Entity<T>().ToTable(t => t.HasCheckConstraint($"CK_{model.Entity<T>().Metadata.GetTableName()}_{column}", $"[{column}] IN ({string.Join(", ", Enum.GetNames<TEnum>().Select(n => $"'{n}'"))})"));
        OnlyValuesOf<Post, PostStatus>(nameof(Post.Status));
        OnlyValuesOf<PostResult, ResultStatus>(nameof(PostResult.Status));

        // The client app's ids are compared exactly: "A1" and "a1" are different people.
        model.Entity<EndUser>().Property(u => u.ExternalId).UseCollation("Latin1_General_100_BIN2");
    }

    protected override void ConfigureConventions(ModelConfigurationBuilder conventions)
    {
        conventions.Properties<DateTime>().HaveConversion<UtcConverter>().HavePrecision(0);
        conventions.Properties<Enum>().HaveConversion<string>().HaveMaxLength(20).AreUnicode(false);
    }

    // Cut to the second here: SQL Server would round up, and a time could then lie in the future.
    sealed class UtcConverter() : ValueConverter<DateTime, DateTime>(v => Second(v.ToUniversalTime()), v => DateTime.SpecifyKind(v, DateTimeKind.Utc));
    static DateTime Second(DateTime t) => t.AddTicks(-(t.Ticks % TimeSpan.TicksPerSecond));

    public override Task<int> SaveChangesAsync(bool acceptAll, CancellationToken cancel = default)
    {
        foreach (var entry in ChangeTracker.Entries<IOwnedByClient>().Where(e => e.State is EntityState.Added or EntityState.Modified or EntityState.Deleted))
        {
            if (entry.State == EntityState.Added && entry.Entity.ClientId == 0) entry.Entity.ClientId = TenantId;
            if (TenantId == 0 || entry.Entity.ClientId != TenantId || (entry.State != EntityState.Added && entry.Property(e => e.ClientId).OriginalValue != TenantId))
                throw new InvalidOperationException($"Refused to save a {entry.Metadata.ClrType.Name} that belongs to another client app.");
        }
        // A varchar column would quietly turn other scripts into "???". Refuse instead.
        foreach (var entry in ChangeTracker.Entries().Where(e => e.State is EntityState.Added or EntityState.Modified))
            foreach (var p in entry.Properties.Where(p => p.CurrentValue is string && p.Metadata.IsUnicode() == false))
                if (((string)p.CurrentValue!).Any(c => c > 127)) throw ApiException.Bad($"\"{JsonNamingPolicy.CamelCase.ConvertName(p.Metadata.Name)}\" may only contain plain letters, digits and signs.");
        return base.SaveChangesAsync(acceptAll, cancel);
    }

    public override int SaveChanges(bool acceptAll) => throw new NotSupportedException("Use SaveChangesAsync.");

    public void Log(string action, string detail = "") => Audit.Add(new AuditEntry
    {
        ClientId = caller.ClientId == 0 ? null : caller.ClientId, UserId = caller.UserId == 0 ? null : caller.UserId,
        Action = action, Detail = Text.Cut(detail, 300), Ip = caller.Ip
    });
}
