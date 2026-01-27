using System;
using Microsoft.EntityFrameworkCore.Migrations;

namespace SchoolERP.Infrastructure.Migrations
{
    public partial class UpdateStudentMasterSchema : Migration
    {
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<Guid>(
                name: "AcademicYearId",
                table: "StudentMasters",
                type: "uniqueidentifier",
                nullable: true);

            migrationBuilder.AddColumn<Guid>(
                name: "ClassId",
                table: "StudentMasters",
                type: "uniqueidentifier",
                nullable: true);

            migrationBuilder.AddColumn<Guid>(
                name: "SectionId",
                table: "StudentMasters",
                type: "uniqueidentifier",
                nullable: true);

            migrationBuilder.CreateIndex(
                name: "IX_StudentMasters_AcademicYearId",
                table: "StudentMasters",
                column: "AcademicYearId");

            migrationBuilder.CreateIndex(
                name: "IX_StudentMasters_ClassId",
                table: "StudentMasters",
                column: "ClassId");

            migrationBuilder.CreateIndex(
                name: "IX_StudentMasters_SectionId",
                table: "StudentMasters",
                column: "SectionId");

            migrationBuilder.AddForeignKey(
                name: "FK_StudentMasters_AcademicYears_AcademicYearId",
                table: "StudentMasters",
                column: "AcademicYearId",
                principalTable: "AcademicYears",
                principalColumn: "AcademicYearId",
                onDelete: ReferentialAction.Restrict);

            migrationBuilder.AddForeignKey(
                name: "FK_StudentMasters_ClassMasters_ClassId",
                table: "StudentMasters",
                column: "ClassId",
                principalTable: "ClassMasters",
                principalColumn: "ClassId",
                onDelete: ReferentialAction.Restrict);

            migrationBuilder.AddForeignKey(
                name: "FK_StudentMasters_SectionMasters_SectionId",
                table: "StudentMasters",
                column: "SectionId",
                principalTable: "SectionMasters",
                principalColumn: "SectionId",
                onDelete: ReferentialAction.Restrict);
        }

        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_StudentMasters_AcademicYears_AcademicYearId",
                table: "StudentMasters");

            migrationBuilder.DropForeignKey(
                name: "FK_StudentMasters_ClassMasters_ClassId",
                table: "StudentMasters");

            migrationBuilder.DropForeignKey(
                name: "FK_StudentMasters_SectionMasters_SectionId",
                table: "StudentMasters");

            migrationBuilder.DropIndex(
                name: "IX_StudentMasters_AcademicYearId",
                table: "StudentMasters");

            migrationBuilder.DropIndex(
                name: "IX_StudentMasters_ClassId",
                table: "StudentMasters");

            migrationBuilder.DropIndex(
                name: "IX_StudentMasters_SectionId",
                table: "StudentMasters");

            migrationBuilder.DropColumn(
                name: "AcademicYearId",
                table: "StudentMasters");

            migrationBuilder.DropColumn(
                name: "ClassId",
                table: "StudentMasters");

            migrationBuilder.DropColumn(
                name: "SectionId",
                table: "StudentMasters");
        }
    }
}
