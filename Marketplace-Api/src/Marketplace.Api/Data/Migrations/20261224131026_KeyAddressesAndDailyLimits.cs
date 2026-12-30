using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Marketplace.Api.Data.Migrations
{
    /// <inheritdoc />
    public partial class KeyAddressesAndDailyLimits : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<int>(
                name: "DailyPictures",
                table: "Clients",
                type: "int",
                nullable: false,
                defaultValue: 0);

            migrationBuilder.AddColumn<int>(
                name: "DailyText",
                table: "Clients",
                type: "int",
                nullable: false,
                defaultValue: 0);

            migrationBuilder.AddColumn<string>(
                name: "AllowedIps",
                table: "ApiKeys",
                type: "varchar(500)",
                unicode: false,
                maxLength: 500,
                nullable: false,
                defaultValue: "");

            // Existing keys are for this computer only until the owner names their servers. Apps still on the old, high defaults get the new ones.
            migrationBuilder.Sql("UPDATE ApiKeys SET AllowedIps = '127.0.0.1 ::1'");
            migrationBuilder.Sql("UPDATE Clients SET DailyText = 300, DailyPictures = 50, MonthlyText = CASE MonthlyText WHEN 20000 THEN 2000 ELSE MonthlyText END, MonthlyPictures = CASE MonthlyPictures WHEN 2000 THEN 300 ELSE MonthlyPictures END");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "DailyPictures",
                table: "Clients");

            migrationBuilder.DropColumn(
                name: "DailyText",
                table: "Clients");

            migrationBuilder.DropColumn(
                name: "AllowedIps",
                table: "ApiKeys");
        }
    }
}
