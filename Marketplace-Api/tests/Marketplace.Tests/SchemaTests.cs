namespace Marketplace.Tests;

/// <summary>The column rules, checked on the real tables, so a new column that breaks them is noticed.</summary>
public class SchemaTests
{
    // The only places where people write in their own language.
    const string Nvarchar = "ApiKeys.Name Audiences.Description Audiences.Guidance Audiences.Name Audit.Detail BrandKits.Description BrandKits.Name BrandKits.Tagline Clients.Name " +
        "PostResults.Message Posts.Caption Templates.Description Templates.Name Templates.Type Users.Description Users.Name Users.Tagline";

    static async Task<string> Columns(string where)
    {
        var app = await App.Get();
        return await app.Value<string>(System.Runtime.CompilerServices.FormattableStringFactory.Create($$"""
            SELECT ISNULL(STRING_AGG(CAST(t.name + '.' + c.name AS varchar(max)), ' ') WITHIN GROUP (ORDER BY t.name, c.name), '') AS Value
            FROM sys.columns c JOIN sys.tables t ON t.object_id = c.object_id JOIN sys.types y ON y.user_type_id = c.user_type_id
            WHERE t.name <> '__EFMigrationsHistory' AND ({{where}})
            """));
    }

    [Fact]
    public async Task Only_text_that_people_write_is_nvarchar() => Assert.Equal(Nvarchar, await Columns("y.name IN ('nvarchar', 'nchar', 'ntext', 'sysname')"));

    [Fact]
    public async Task Only_the_expected_types_are_used() =>
        Assert.Equal("", await Columns("y.name NOT IN ('int', 'smallint', 'bit', 'varchar', 'char', 'nvarchar', 'datetime2', 'date', 'binary', 'varbinary', 'timestamp') OR (y.name = 'datetime2' AND c.scale <> 0)"));

    [Fact]
    public async Task Ids_are_int() => Assert.Equal("Connections.SelectedId PostResults.ExternalId Users.ExternalId", await Columns("c.name LIKE '%Id' AND y.name <> 'int'"));

    [Fact]
    public async Task Everything_has_a_limit() => Assert.Equal("", await Columns("""
        c.max_length = -1 AND NOT EXISTS (SELECT 1 FROM sys.check_constraints k WHERE k.parent_object_id = t.object_id AND k.is_disabled = 0 AND k.definition LIKE '%datalength(_' + c.name + '_)<=%')
        """));

    [Fact]
    public async Task Every_table_and_index_is_compressed() => Assert.Equal(0, await (await App.Get()).Value<int>($"""
        SELECT COUNT(*) AS Value FROM sys.partitions p JOIN sys.tables t ON t.object_id = p.object_id WHERE t.name <> '__EFMigrationsHistory' AND p.data_compression_desc <> 'PAGE'
        """));

    [Fact]
    public async Task Times_are_stored_and_answered_in_utc()
    {
        var app = await App.Get();
        var user = await (await app.NewTenant()).Branded("u");
        var kit = (await user.Get("/v1/brand-kits"))[0]!;
        var id = (int)kit["id"]!;
        Assert.InRange(await app.Value<int>($"SELECT DATEDIFF(second, UpdatedAt, SYSUTCDATETIME()) AS Value FROM BrandKits WHERE Id = {id}"), 0, 60);
        var answered = kit["updatedAt"]!.ToString();
        Assert.EndsWith("Z", answered);
        Assert.InRange((DateTimeOffset.UtcNow - DateTimeOffset.Parse(answered)).TotalSeconds, 0, 60);

        var post = await user.Post("/v1/posts", new { caption = "x", networks = new[] { "x" }, action = "schedule", scheduledAt = DateTimeOffset.UtcNow.AddDays(2).ToOffset(TimeSpan.FromMinutes(330)).ToString("yyyy-MM-ddT09:00:00zzz") });
        var postId = (int)post["id"]!;
        Assert.Equal("03:30:00", await app.Value<string>($"SELECT CONVERT(varchar(8), ScheduledAt, 108) AS Value FROM Posts WHERE Id = {postId}"));
        Assert.EndsWith("T03:30:00Z", (await user.Get($"/v1/posts/{postId}"))["scheduledAt"]!.ToString());
    }

    [Fact]
    public async Task A_uuid_from_a_client_app_is_one_person_however_it_is_written()
    {
        var app = await App.Get();
        var tenant = await app.NewTenant();
        await tenant.Branded("3F2504E0-4F89-41D3-9A0C-0305E82C3301");
        Assert.Single((await (await tenant.Person("3f2504e0-4f89-41d3-9a0c-0305e82c3301")).Get("/v1/brand-kits")).AsArray());
        Assert.Empty((await (await tenant.Person("ABC")).Get("/v1/brand-kits")).AsArray());
        Assert.Equal(2, await app.Value<int>($"SELECT COUNT(*) AS Value FROM Users WHERE ClientId = {int.Parse(tenant.Id)}"));
        Assert.True((int)(await tenant.Server(HttpMethod.Delete, "/v1/users/3F2504E0-4F89-41D3-9A0C-0305E82C3301")).Status < 300);
        Assert.Equal(1, await app.Value<int>($"SELECT COUNT(*) AS Value FROM Users WHERE ClientId = {int.Parse(tenant.Id)}"));
    }

    [Fact]
    public async Task Any_language_is_kept_and_never_turned_into_question_marks()
    {
        var app = await App.Get();
        var tenant = await app.NewTenant();
        var user = await tenant.Branded("u", "सूर्योदय બેકરી 🎂");
        Assert.Equal("सूर्योदय બેકરી 🎂", (await user.Get("/v1/brand-kits"))[0]!["name"]!.ToString());
        var post = await user.Post("/v1/posts", new { caption = "नमस्ते 🙏", design = TestPictures.Design("मुफ़्त जाँच") });
        var saved = await user.Get($"/v1/posts/{post["id"]}");
        Assert.Equal("नमस्ते 🙏", saved["caption"]!.ToString());
        Assert.Contains(saved["design"]!["elements"]!.AsArray(), e => e!["text"]?.ToString() == "मुफ़्त जाँच");
        var (status, body, _) = await tenant.Server(HttpMethod.Post, "/v1/tokens", new { userId = "उपयोगकर्ता" });
        Assert.True((int)status == 400, $"{status} {body}");
        await user.Post("/v1/posts", new { caption = new string('अ', 500) });
        await user.Fails(400, "invalid_request", HttpMethod.Post, "/v1/posts", new { caption = new string('अ', 501) });
    }
}
