using System;
using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Marketplace.Api.Data.Migrations
{
    /// <inheritdoc />
    public partial class SmallerRows : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            // What the new rules would trip over: rows of people who are gone, and X links now worked out from the caption.
            migrationBuilder.Sql("DELETE a FROM ConnectAttempts a WHERE NOT EXISTS (SELECT 1 FROM Users u WHERE u.Id = a.UserId)");
            migrationBuilder.Sql("DELETE m FROM Media m WHERE m.UserId IS NOT NULL AND NOT EXISTS (SELECT 1 FROM Users u WHERE u.Id = m.UserId)");
            migrationBuilder.Sql("UPDATE PostResults SET Url = '', Message = '' WHERE Status = 'ByHand'");

            migrationBuilder.DropColumn(
                name: "CreatedAt",
                table: "Users");

            migrationBuilder.DropColumn(
                name: "CreatedAt",
                table: "Templates");

            migrationBuilder.DropColumn(
                name: "CreatedByUserId",
                table: "Templates");

            migrationBuilder.DropColumn(
                name: "CreatedAt",
                table: "Posts");

            migrationBuilder.DropColumn(
                name: "CreatedAt",
                table: "BrandKits");

            migrationBuilder.AlterColumn<string>(
                name: "Url",
                table: "PostResults",
                type: "varchar(500)",
                unicode: false,
                maxLength: 500,
                nullable: false,
                oldClrType: typeof(string),
                oldType: "varchar(2600)",
                oldUnicode: false,
                oldMaxLength: 2600);

            migrationBuilder.AlterColumn<short>(
                name: "Width",
                table: "Media",
                type: "smallint",
                nullable: false,
                oldClrType: typeof(int),
                oldType: "int");

            migrationBuilder.AlterColumn<short>(
                name: "Height",
                table: "Media",
                type: "smallint",
                nullable: false,
                oldClrType: typeof(int),
                oldType: "int");

            migrationBuilder.CreateIndex(
                name: "IX_Media_UserId",
                table: "Media",
                column: "UserId");

            migrationBuilder.CreateIndex(
                name: "IX_ConnectAttempts_UserId",
                table: "ConnectAttempts",
                column: "UserId");

            migrationBuilder.AddForeignKey(
                name: "FK_ConnectAttempts_Users_UserId",
                table: "ConnectAttempts",
                column: "UserId",
                principalTable: "Users",
                principalColumn: "Id",
                onDelete: ReferentialAction.Restrict);

            migrationBuilder.AddForeignKey(
                name: "FK_Media_Users_UserId",
                table: "Media",
                column: "UserId",
                principalTable: "Users",
                principalColumn: "Id",
                onDelete: ReferentialAction.Restrict);

            // Stores repeated values once per page and English text at one byte a letter. SchemaTests checks that new tables have it too.
            migrationBuilder.Sql("""
                DECLARE @sql nvarchar(max) = '';
                SELECT @sql += 'ALTER TABLE ' + QUOTENAME(name) + ' REBUILD WITH (DATA_COMPRESSION = PAGE); ALTER INDEX ALL ON ' + QUOTENAME(name) + ' REBUILD WITH (DATA_COMPRESSION = PAGE); '
                FROM sys.tables WHERE name <> '__EFMigrationsHistory';
                EXEC sp_executesql @sql;
                """);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_ConnectAttempts_Users_UserId",
                table: "ConnectAttempts");

            migrationBuilder.DropForeignKey(
                name: "FK_Media_Users_UserId",
                table: "Media");

            migrationBuilder.DropIndex(
                name: "IX_Media_UserId",
                table: "Media");

            migrationBuilder.DropIndex(
                name: "IX_ConnectAttempts_UserId",
                table: "ConnectAttempts");

            migrationBuilder.AddColumn<DateTime>(
                name: "CreatedAt",
                table: "Users",
                type: "datetime2(0)",
                precision: 0,
                nullable: false,
                defaultValue: new DateTime(1, 1, 1, 0, 0, 0, 0, DateTimeKind.Unspecified));

            migrationBuilder.AddColumn<DateTime>(
                name: "CreatedAt",
                table: "Templates",
                type: "datetime2(0)",
                precision: 0,
                nullable: false,
                defaultValue: new DateTime(1, 1, 1, 0, 0, 0, 0, DateTimeKind.Unspecified));

            migrationBuilder.AddColumn<int>(
                name: "CreatedByUserId",
                table: "Templates",
                type: "int",
                nullable: false,
                defaultValue: 0);

            migrationBuilder.AddColumn<DateTime>(
                name: "CreatedAt",
                table: "Posts",
                type: "datetime2(0)",
                precision: 0,
                nullable: false,
                defaultValue: new DateTime(1, 1, 1, 0, 0, 0, 0, DateTimeKind.Unspecified));

            migrationBuilder.AlterColumn<string>(
                name: "Url",
                table: "PostResults",
                type: "varchar(2600)",
                unicode: false,
                maxLength: 2600,
                nullable: false,
                oldClrType: typeof(string),
                oldType: "varchar(500)",
                oldUnicode: false,
                oldMaxLength: 500);

            migrationBuilder.AlterColumn<int>(
                name: "Width",
                table: "Media",
                type: "int",
                nullable: false,
                oldClrType: typeof(short),
                oldType: "smallint");

            migrationBuilder.AlterColumn<int>(
                name: "Height",
                table: "Media",
                type: "int",
                nullable: false,
                oldClrType: typeof(short),
                oldType: "smallint");

            migrationBuilder.AddColumn<DateTime>(
                name: "CreatedAt",
                table: "BrandKits",
                type: "datetime2(0)",
                precision: 0,
                nullable: false,
                defaultValue: new DateTime(1, 1, 1, 0, 0, 0, 0, DateTimeKind.Unspecified));
        }
    }
}
