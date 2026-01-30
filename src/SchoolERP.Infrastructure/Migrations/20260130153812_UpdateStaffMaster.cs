using System;
using Microsoft.EntityFrameworkCore.Migrations;

namespace SchoolERP.Infrastructure.Migrations
{
    public partial class UpdateStaffMaster : Migration
    {
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.RenameColumn(
                name: "Designation",
                table: "StaffMasters",
                newName: "ProfilePhotoPath");

            migrationBuilder.AlterColumn<string>(
                name: "StaffName",
                table: "StaffMasters",
                type: "nvarchar(100)",
                maxLength: 100,
                nullable: false,
                oldClrType: typeof(string),
                oldType: "nvarchar(max)");

            migrationBuilder.AlterColumn<string>(
                name: "StaffCode",
                table: "StaffMasters",
                type: "nvarchar(20)",
                maxLength: 20,
                nullable: false,
                defaultValue: "",
                oldClrType: typeof(string),
                oldType: "nvarchar(max)",
                oldNullable: true);

            migrationBuilder.AlterColumn<string>(
                name: "Mobile",
                table: "StaffMasters",
                type: "nvarchar(15)",
                maxLength: 15,
                nullable: true,
                oldClrType: typeof(string),
                oldType: "nvarchar(max)",
                oldNullable: true);

            migrationBuilder.AlterColumn<string>(
                name: "Email",
                table: "StaffMasters",
                type: "nvarchar(100)",
                maxLength: 100,
                nullable: true,
                oldClrType: typeof(string),
                oldType: "nvarchar(max)",
                oldNullable: true);

            migrationBuilder.AddColumn<string>(
                name: "AadhaarNo",
                table: "StaffMasters",
                type: "nvarchar(max)",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "CurrentAddress",
                table: "StaffMasters",
                type: "nvarchar(max)",
                nullable: true);

            migrationBuilder.AddColumn<DateTime>(
                name: "DateOfBirth",
                table: "StaffMasters",
                type: "datetime2",
                nullable: true);

            migrationBuilder.AddColumn<DateTime>(
                name: "DateOfJoining",
                table: "StaffMasters",
                type: "datetime2",
                nullable: true);

            migrationBuilder.AddColumn<int>(
                name: "DepartmentId",
                table: "StaffMasters",
                type: "int",
                nullable: true);

            migrationBuilder.AddColumn<int>(
                name: "DesignationId",
                table: "StaffMasters",
                type: "int",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "DocumentPaths",
                table: "StaffMasters",
                type: "nvarchar(max)",
                nullable: true);

            migrationBuilder.AddColumn<int>(
                name: "EmploymentTypeId",
                table: "StaffMasters",
                type: "int",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "Gender",
                table: "StaffMasters",
                type: "nvarchar(20)",
                maxLength: 20,
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "PanNo",
                table: "StaffMasters",
                type: "nvarchar(max)",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "PermanentAddress",
                table: "StaffMasters",
                type: "nvarchar(max)",
                nullable: true);

            migrationBuilder.AddColumn<int>(
                name: "QualificationId",
                table: "StaffMasters",
                type: "int",
                nullable: true);

            migrationBuilder.AddColumn<int>(
                name: "Status",
                table: "StaffMasters",
                type: "int",
                nullable: false,
                defaultValue: 0);

            migrationBuilder.CreateIndex(
                name: "IX_StaffMasters_DepartmentId",
                table: "StaffMasters",
                column: "DepartmentId");

            migrationBuilder.CreateIndex(
                name: "IX_StaffMasters_DesignationId",
                table: "StaffMasters",
                column: "DesignationId");

            migrationBuilder.CreateIndex(
                name: "IX_StaffMasters_EmploymentTypeId",
                table: "StaffMasters",
                column: "EmploymentTypeId");

            migrationBuilder.CreateIndex(
                name: "IX_StaffMasters_QualificationId",
                table: "StaffMasters",
                column: "QualificationId");

            migrationBuilder.AddForeignKey(
                name: "FK_StaffMasters_MasterDepartments_DepartmentId",
                table: "StaffMasters",
                column: "DepartmentId",
                principalTable: "MasterDepartments",
                principalColumn: "Id",
                onDelete: ReferentialAction.Restrict);

            migrationBuilder.AddForeignKey(
                name: "FK_StaffMasters_MasterDesignations_DesignationId",
                table: "StaffMasters",
                column: "DesignationId",
                principalTable: "MasterDesignations",
                principalColumn: "Id",
                onDelete: ReferentialAction.Restrict);

            migrationBuilder.AddForeignKey(
                name: "FK_StaffMasters_MasterEmploymentTypes_EmploymentTypeId",
                table: "StaffMasters",
                column: "EmploymentTypeId",
                principalTable: "MasterEmploymentTypes",
                principalColumn: "Id",
                onDelete: ReferentialAction.Restrict);

            migrationBuilder.AddForeignKey(
                name: "FK_StaffMasters_MasterQualifications_QualificationId",
                table: "StaffMasters",
                column: "QualificationId",
                principalTable: "MasterQualifications",
                principalColumn: "Id",
                onDelete: ReferentialAction.Restrict);
        }

        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropForeignKey(
                name: "FK_StaffMasters_MasterDepartments_DepartmentId",
                table: "StaffMasters");

            migrationBuilder.DropForeignKey(
                name: "FK_StaffMasters_MasterDesignations_DesignationId",
                table: "StaffMasters");

            migrationBuilder.DropForeignKey(
                name: "FK_StaffMasters_MasterEmploymentTypes_EmploymentTypeId",
                table: "StaffMasters");

            migrationBuilder.DropForeignKey(
                name: "FK_StaffMasters_MasterQualifications_QualificationId",
                table: "StaffMasters");

            migrationBuilder.DropIndex(
                name: "IX_StaffMasters_DepartmentId",
                table: "StaffMasters");

            migrationBuilder.DropIndex(
                name: "IX_StaffMasters_DesignationId",
                table: "StaffMasters");

            migrationBuilder.DropIndex(
                name: "IX_StaffMasters_EmploymentTypeId",
                table: "StaffMasters");

            migrationBuilder.DropIndex(
                name: "IX_StaffMasters_QualificationId",
                table: "StaffMasters");

            migrationBuilder.DropColumn(
                name: "AadhaarNo",
                table: "StaffMasters");

            migrationBuilder.DropColumn(
                name: "CurrentAddress",
                table: "StaffMasters");

            migrationBuilder.DropColumn(
                name: "DateOfBirth",
                table: "StaffMasters");

            migrationBuilder.DropColumn(
                name: "DateOfJoining",
                table: "StaffMasters");

            migrationBuilder.DropColumn(
                name: "DepartmentId",
                table: "StaffMasters");

            migrationBuilder.DropColumn(
                name: "DesignationId",
                table: "StaffMasters");

            migrationBuilder.DropColumn(
                name: "DocumentPaths",
                table: "StaffMasters");

            migrationBuilder.DropColumn(
                name: "EmploymentTypeId",
                table: "StaffMasters");

            migrationBuilder.DropColumn(
                name: "Gender",
                table: "StaffMasters");

            migrationBuilder.DropColumn(
                name: "PanNo",
                table: "StaffMasters");

            migrationBuilder.DropColumn(
                name: "PermanentAddress",
                table: "StaffMasters");

            migrationBuilder.DropColumn(
                name: "QualificationId",
                table: "StaffMasters");

            migrationBuilder.DropColumn(
                name: "Status",
                table: "StaffMasters");

            migrationBuilder.RenameColumn(
                name: "ProfilePhotoPath",
                table: "StaffMasters",
                newName: "Designation");

            migrationBuilder.AlterColumn<string>(
                name: "StaffName",
                table: "StaffMasters",
                type: "nvarchar(max)",
                nullable: false,
                oldClrType: typeof(string),
                oldType: "nvarchar(100)",
                oldMaxLength: 100);

            migrationBuilder.AlterColumn<string>(
                name: "StaffCode",
                table: "StaffMasters",
                type: "nvarchar(max)",
                nullable: true,
                oldClrType: typeof(string),
                oldType: "nvarchar(20)",
                oldMaxLength: 20);

            migrationBuilder.AlterColumn<string>(
                name: "Mobile",
                table: "StaffMasters",
                type: "nvarchar(max)",
                nullable: true,
                oldClrType: typeof(string),
                oldType: "nvarchar(15)",
                oldMaxLength: 15,
                oldNullable: true);

            migrationBuilder.AlterColumn<string>(
                name: "Email",
                table: "StaffMasters",
                type: "nvarchar(max)",
                nullable: true,
                oldClrType: typeof(string),
                oldType: "nvarchar(100)",
                oldMaxLength: 100,
                oldNullable: true);
        }
    }
}
