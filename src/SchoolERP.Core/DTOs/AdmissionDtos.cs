using System;
using System.ComponentModel.DataAnnotations;
using SchoolERP.Core.Enums;

namespace SchoolERP.Core.DTOs
{
    public class CreateAdmissionDto
    {
        [Required]
        public string ClassApplied { get; set; }
        public Guid? ClassId { get; set; } // Link to ClassMaster

        public string AcademicYear { get; set; }
        public Guid? AcademicYearId { get; set; } // Link to AcademicYear

        // Student
        [Required]
        public string FirstName { get; set; }
        [Required]
        public string LastName { get; set; }
        [Required]
        public DateTime DateOfBirth { get; set; }
        [Required]
        public string Gender { get; set; }

        public string Nationality { get; set; }
        public string Religion { get; set; }
        public string Community { get; set; }
        public string AadhaarNo { get; set; }
        public string BloodGroup { get; set; }
        public string MotherTongue { get; set; }
        public string IdentificationMark1 { get; set; }
        public string IdentificationMark2 { get; set; }

        // Parents
        [Required]
        public string FatherName { get; set; }
        [Required]
        public string FatherMobile { get; set; }
        public string FatherEmail { get; set; }
        public string FatherOccupation { get; set; }
        public string FatherQualification { get; set; }
        public string FatherAnnualIncome { get; set; }

        [Required]
        public string MotherName { get; set; }
        public string MotherMobile { get; set; }
        public string MotherEmail { get; set; }
        public string MotherOccupation { get; set; }
        public string MotherQualification { get; set; }
        public string MotherAnnualIncome { get; set; }

        public string GuardianName { get; set; }
        public string GuardianMobile { get; set; }
        public string GuardianRelation { get; set; }

        // Address
        [Required]
        public string PermanentAddress { get; set; }
        public string PermanentCity { get; set; }
        public string PermanentState { get; set; }
        public string PermanentPincode { get; set; }
        
        public string CommunicationAddress { get; set; }
        public string CommunicationCity { get; set; }
        public string CommunicationState { get; set; }
        public string CommunicationPincode { get; set; }

        // Previous School
        public string PreviousSchoolName { get; set; }
        public string PreviousClass { get; set; }

        public string StudentPhotoUrl { get; set; }
        public string FatherPhotoUrl { get; set; }
        public string MotherPhotoUrl { get; set; }
    }

    public class UpdateAdmissionStatusDto
    {
        public AdmissionStatus Status { get; set; }
        public string Remarks { get; set; }
        public Guid? ClassId { get; set; }
        public Guid? SectionId { get; set; }
    }
}
