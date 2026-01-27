using System;
using Microsoft.EntityFrameworkCore.Migrations;

namespace SchoolERP.Infrastructure.Migrations
{
    public partial class FixStudentAdmissionSchema : Migration
    {
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AddColumn<Guid>(
                name: "AcademicYearId",
                table: "StudentAdmissions",
                type: "uniqueidentifier",
                nullable: true);

            migrationBuilder.AddColumn<Guid>(
                name: "ClassId",
                table: "StudentAdmissions",
                type: "uniqueidentifier",
                nullable: true);

            migrationBuilder.CreateIndex(
                name: "IX_StudentAdmissions_AcademicYearId",
                table: "StudentAdmissions",
                column: "AcademicYearId");

            migrationBuilder.CreateIndex(
                name: "IX_StudentAdmissions_ClassId",
                table: "StudentAdmissions",
                column: "ClassId");

            migrationBuilder.AddForeignKey(
                name: "FK_StudentAdmissions_AcademicYears_AcademicYearId",
                table: "StudentAdmissions",
                column: "AcademicYearId",
                principalTable: "AcademicYears",
                principalColumn: "AcademicYearId",
                onDelete: ReferentialAction.Restrict);

            migrationBuilder.AddForeignKey(
                name: "FK_StudentAdmissions_ClassMasters_ClassId",
                table: "StudentAdmissions",
                column: "ClassId",
                principalTable: "ClassMasters",
                principalColumn: "ClassId",
                onDelete: ReferentialAction.Restrict);
        }

        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_StudentAdmissions_AcademicYears_AcademicYearId",
                table: "StudentAdmissions");

            migrationBuilder.DropForeignKey(
                name: "FK_StudentAdmissions_ClassMasters_ClassId",
                table: "StudentAdmissions");

            migrationBuilder.DropIndex(
                name: "IX_StudentAdmissions_AcademicYearId",
                table: "StudentAdmissions");

            migrationBuilder.DropIndex(
                name: "IX_StudentAdmissions_ClassId",
                table: "StudentAdmissions");

            migrationBuilder.DropColumn(
                name: "AcademicYearId",
                table: "StudentAdmissions");

            migrationBuilder.DropColumn(
                name: "ClassId",
                table: "StudentAdmissions");
        }
    }
}
