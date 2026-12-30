using System.Net;
using static System.Net.Http.HttpMethod;

namespace Marketplace.Tests;

public class DeadlockTests
{
    /// <summary>In small tables SQL Server reads every row, so people who have nothing to do with each other can still block one another.</summary>
    [Fact]
    public async Task People_who_save_and_leave_at_the_same_moment_do_not_get_errors()
    {
        var app = await App.Get();
        var tenant = await app.NewTenant();
        for (var round = 0; round < 3; round++)
        {
            var people = await Task.WhenAll(Enumerable.Range(0, 24).Select(async n => (Id: $"r{round}-{n}", Person: await tenant.Branded($"r{round}-{n}"))));
            var work = people.SelectMany((p, n) => n % 2 == 0
                ? new[] { tenant.Server(Delete, $"/v1/users/{p.Id}") }
                : [p.Person.Send(Post, "/v1/brand-kits", new { name = "Second", isDefault = true }), p.Person.Send(Post, "/v1/brand-kits", new { name = "Third", isDefault = true })]);
            var answers = await Task.WhenAll(work);
            Assert.All(answers, a => Assert.True(a.Status < HttpStatusCode.InternalServerError, $"{a.Status} {a.Body}"));
        }
    }
}
