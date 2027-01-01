using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace Marketplace.Api.Data.Migrations
{
    /// <inheritdoc />
    public partial class Videos : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropCheckConstraint(
                name: "CK_MediaContent_Bytes_Size",
                table: "MediaContent");

            migrationBuilder.AddColumn<int>(
                name: "CoverAtMs",
                table: "Posts",
                type: "int",
                nullable: true);

            migrationBuilder.AddColumn<int>(
                name: "VideoMediaId",
                table: "Posts",
                type: "int",
                nullable: true);

            migrationBuilder.CreateIndex(
                name: "IX_Posts_VideoMediaId",
                table: "Posts",
                column: "VideoMediaId");
            migrationBuilder.Sql("ALTER INDEX [IX_Posts_VideoMediaId] ON [Posts] REBUILD WITH (DATA_COMPRESSION = PAGE);");

            migrationBuilder.AddCheckConstraint(
                name: "CK_MediaContent_Bytes_Size",
                table: "MediaContent",
                sql: "DATALENGTH([Bytes]) <= 104857600");

            migrationBuilder.AddForeignKey(
                name: "FK_Posts_Media_VideoMediaId",
                table: "Posts",
                column: "VideoMediaId",
                principalTable: "Media",
                principalColumn: "Id",
                onDelete: ReferentialAction.Restrict);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_Posts_Media_VideoMediaId",
                table: "Posts");

            migrationBuilder.DropIndex(
                name: "IX_Posts_VideoMediaId",
                table: "Posts");

            migrationBuilder.DropCheckConstraint(
                name: "CK_MediaContent_Bytes_Size",
                table: "MediaContent");

            migrationBuilder.DropColumn(
                name: "CoverAtMs",
                table: "Posts");

            migrationBuilder.DropColumn(
                name: "VideoMediaId",
                table: "Posts");

            migrationBuilder.AddCheckConstraint(
                name: "CK_MediaContent_Bytes_Size",
                table: "MediaContent",
                sql: "DATALENGTH([Bytes]) <= 4194304");
        }
    }
}
