using System.Net;
using Marketplace.Api;
using Cleaner = Marketplace.Api.Data.Cleaner;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Logging.Abstractions;
using static System.Net.Http.HttpMethod;

namespace Marketplace.Tests;

public class CleaningTests
{
    [Fact]
    public async Task Only_what_nothing_uses_is_deleted()
    {
        var app = await App.Get();
        var tenant = await app.NewTenant();
        var admin = await tenant.Person("staff", "admin");
        var user = await tenant.Branded("u");
        async Task<int> Add(Person who, string path) => (int)(await who.Post(path, TestPictures.Png(60, 60)))["id"]!;
        int unused = await Add(user, "/v1/media"), inPost = await Add(user, "/v1/media"), logo = await Add(user, "/v1/media?logo=true"), fresh = await Add(user, "/v1/media");
        int unusedLibrary = await Add(admin, "/v1/admin/media"), inTemplate = await Add(admin, "/v1/admin/media"), libraryInPost = await Add(admin, "/v1/admin/media");
        await user.Post("/v1/brand-kits", new { name = "Second", logoMediaId = logo });
        foreach (var id in new[] { inPost, libraryInPost }) await user.Post("/v1/posts", new { caption = "x", design = TestPictures.Design(picture: $"media:{id}") });
        await admin.Post("/v1/admin/templates", new { name = "T", design = TestPictures.Design(picture: $"media:{inTemplate}") });
        await user.SignIn("facebook", "left");
        var client = int.Parse(tenant.Id);
        await app.Sql($"UPDATE Media SET CreatedAt = DATEADD(day, -91, SYSUTCDATETIME()) WHERE ClientId = {client} AND Id <> {fresh}");
        await app.Sql($"UPDATE ConnectAttempts SET CreatedAt = DATEADD(hour, -2, SYSUTCDATETIME()) WHERE ClientId = {client}");
        await app.Sql($"INSERT INTO AiUsage (ClientId, Day, UserId, Kind, Count) VALUES ({client}, DATEADD(day, -63, SYSUTCDATETIME()), 1, 'text', 5), ({client}, DATEADD(day, -61, SYSUTCDATETIME()), 1, 'text', 5)");
        await app.Sql($"UPDATE TOP (1) Audit SET At = DATEADD(day, -366, SYSUTCDATETIME()) WHERE ClientId = {client}");

        var services = app.Factory.Services;
        await new Cleaner(services.GetRequiredService<IServiceScopeFactory>(), services.GetRequiredService<Settings>(), NullLogger<Cleaner>.Instance).Run();

        Assert.Equal(0, await app.Value<int>($"SELECT COUNT(*) AS Value FROM MediaContent WHERE MediaId IN ({unused}, {unusedLibrary})"));
        Assert.Equal(5, await app.Value<int>($"SELECT COUNT(*) AS Value FROM Media WHERE Id IN ({inPost}, {logo}, {fresh}, {inTemplate}, {libraryInPost})"));
        Assert.Equal(2, await app.Value<int>($"SELECT COUNT(*) AS Value FROM Posts p JOIN Media m ON m.Id = p.ImageMediaId WHERE p.ClientId = {client}"));
        Assert.Equal(1, await app.Value<int>($"SELECT COUNT(*) AS Value FROM AiUsage WHERE ClientId = {client}"));
        Assert.Equal(0, await app.Value<int>($"SELECT (SELECT COUNT(*) FROM ConnectAttempts WHERE ClientId = {client}) + (SELECT COUNT(*) FROM Audit WHERE ClientId = {client} AND At < DATEADD(day, -365, SYSUTCDATETIME())) AS Value"));
    }

    [Fact]
    public async Task A_deleted_persons_token_stops_at_once()
    {
        var app = await App.Get();
        var tenant = await app.NewTenant();
        var user = await tenant.Branded("leaver");
        Assert.Equal(HttpStatusCode.NoContent, (await tenant.Server(Delete, "/v1/users/leaver")).Status);
        await user.Fails(401, "invalid_token", Get, "/v1/brand-kits");
        await user.Fails(401, "invalid_token", Post, "/v1/media", TestPictures.Png(60, 60));
    }

    [Fact]
    public async Task One_person_cannot_fill_the_database_with_posts()
    {
        var app = await App.Get();
        var tenant = await app.NewTenant();
        var user = await tenant.Branded("u");
        await user.Post("/v1/posts", new { caption = "x" });
        await app.Sql($"INSERT INTO Posts (ClientId, UserId, Status, Caption, Networks, UpdatedAt) SELECT TOP (1999) p.ClientId, p.UserId, 'Draft', '', '', SYSUTCDATETIME() FROM Posts p CROSS JOIN sys.all_columns WHERE p.ClientId = {int.Parse(tenant.Id)}");
        await user.Fails(409, "conflict", Post, "/v1/posts", new { caption = "x" });
    }
}
