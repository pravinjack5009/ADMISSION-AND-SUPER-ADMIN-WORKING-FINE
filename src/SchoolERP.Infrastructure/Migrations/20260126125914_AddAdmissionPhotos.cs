using Microsoft.EntityFrameworkCore.Migrations;

namespace SchoolERP.Infrastructure.Migrations
{
    public partial class AddAdmissionPhotos : Migration
    {
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.RenameColumn(
                name: "PhotoUrl",
                table: "StudentAdmissions",
                newName: "StudentPhotoUrl");

            migrationBuilder.AddColumn<string>(
                name: "CommunicationCity",
                table: "StudentAdmissions",
                type: "nvarchar(max)",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "CommunicationPincode",
                table: "StudentAdmissions",
                type: "nvarchar(max)",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "CommunicationState",
                table: "StudentAdmissions",
                type: "nvarchar(max)",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "FatherAnnualIncome",
                table: "StudentAdmissions",
                type: "nvarchar(max)",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "FatherEmail",
                table: "StudentAdmissions",
                type: "nvarchar(max)",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "FatherPhotoUrl",
                table: "StudentAdmissions",
                type: "nvarchar(max)",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "FatherQualification",
                table: "StudentAdmissions",
                type: "nvarchar(max)",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "GuardianRelation",
                table: "StudentAdmissions",
                type: "nvarchar(max)",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "IdentificationMark1",
                table: "StudentAdmissions",
                type: "nvarchar(max)",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "IdentificationMark2",
                table: "StudentAdmissions",
                type: "nvarchar(max)",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "MotherAnnualIncome",
                table: "StudentAdmissions",
                type: "nvarchar(max)",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "MotherEmail",
                table: "StudentAdmissions",
                type: "nvarchar(max)",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "MotherPhotoUrl",
                table: "StudentAdmissions",
                type: "nvarchar(max)",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "MotherQualification",
                table: "StudentAdmissions",
                type: "nvarchar(max)",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "PermanentCity",
                table: "StudentAdmissions",
                type: "nvarchar(max)",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "PermanentPincode",
                table: "StudentAdmissions",
                type: "nvarchar(max)",
                nullable: true);

            migrationBuilder.AddColumn<string>(
                name: "PermanentState",
                table: "StudentAdmissions",
                type: "nvarchar(max)",
                nullable: true);
        }

        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "CommunicationCity",
                table: "StudentAdmissions");

            migrationBuilder.DropColumn(
                name: "CommunicationPincode",
                table: "StudentAdmissions");

            migrationBuilder.DropColumn(
                name: "CommunicationState",
                table: "StudentAdmissions");

            migrationBuilder.DropColumn(
                name: "FatherAnnualIncome",
                table: "StudentAdmissions");

            migrationBuilder.DropColumn(
                name: "FatherEmail",
                table: "StudentAdmissions");

            migrationBuilder.DropColumn(
                name: "FatherPhotoUrl",
                table: "StudentAdmissions");

            migrationBuilder.DropColumn(
                name: "FatherQualification",
                table: "StudentAdmissions");

            migrationBuilder.DropColumn(
                name: "GuardianRelation",
                table: "StudentAdmissions");

            migrationBuilder.DropColumn(
                name: "IdentificationMark1",
                table: "StudentAdmissions");

            migrationBuilder.DropColumn(
                name: "IdentificationMark2",
                table: "StudentAdmissions");

            migrationBuilder.DropColumn(
                name: "MotherAnnualIncome",
                table: "StudentAdmissions");

            migrationBuilder.DropColumn(
                name: "MotherEmail",
                table: "StudentAdmissions");

            migrationBuilder.DropColumn(
                name: "MotherPhotoUrl",
                table: "StudentAdmissions");

            migrationBuilder.DropColumn(
                name: "MotherQualification",
                table: "StudentAdmissions");

            migrationBuilder.DropColumn(
                name: "PermanentCity",
                table: "StudentAdmissions");

            migrationBuilder.DropColumn(
                name: "PermanentPincode",
                table: "StudentAdmissions");

            migrationBuilder.DropColumn(
                name: "PermanentState",
                table: "StudentAdmissions");

            migrationBuilder.RenameColumn(
                name: "StudentPhotoUrl",
                table: "StudentAdmissions",
                newName: "PhotoUrl");
        }
    }
}
