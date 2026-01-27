using System;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using SchoolERP.Core.Enums;

namespace SchoolERP.Core.Entities
{
    public class StudentAdmission
    {
        [Key]
        public Guid AdmissionId { get; set; } = Guid.NewGuid();

        public string ApplicationNo { get; set; } // Auto-generated e.g. APP-2024-001

        [Required]
        public Guid SchoolId { get; set; }

        [ForeignKey("SchoolId")]
        public School School { get; set; }

        public string AcademicYear { get; set; } // e.g. "2024-2025"
        public Guid? AcademicYearId { get; set; }
        
        [ForeignKey("AcademicYearId")]
        public AcademicYear AcademicYearObj { get; set; }

        [Required]
        public string ClassApplied { get; set; }
        public Guid? ClassId { get; set; }

        [ForeignKey("ClassId")]
        public ClassMaster Class { get; set; }

        public AdmissionStatus Status { get; set; } = AdmissionStatus.Draft;

        // --- Student Details ---
        [Required]
        public string FirstName { get; set; }
        public string MiddleName { get; set; }
        [Required]
        public string LastName { get; set; }
        
        [Required]
        public DateTime DateOfBirth { get; set; }
        
        [Required]
        public string Gender { get; set; } 

        public string Nationality { get; set; }
        public string Religion { get; set; }
        public string Community { get; set; }
        public string Caste { get; set; }
        public string MotherTongue { get; set; }
        
        public string AadhaarNo { get; set; }
        public string BloodGroup { get; set; }
        public string IdentificationMark1 { get; set; }
        public string IdentificationMark2 { get; set; }

        // --- Parent / Guardian Details ---
        [Required]
        public string FatherName { get; set; }
        public string FatherOccupation { get; set; }
        public string FatherQualification { get; set; }
        public string FatherAnnualIncome { get; set; }
        public string FatherMobile { get; set; }
        public string FatherEmail { get; set; }

        [Required]
        public string MotherName { get; set; }
        public string MotherOccupation { get; set; }
        public string MotherQualification { get; set; }
        public string MotherAnnualIncome { get; set; }
        public string MotherMobile { get; set; }
        public string MotherEmail { get; set; }

        public string GuardianName { get; set; }
        public string GuardianMobile { get; set; }
        public string GuardianRelation { get; set; }
        public string GuardianAnnualIncome { get; set; }

        public string PrimaryEmail { get; set; }

        // --- Address ---
        [Required]
        public string PermanentAddress { get; set; }
        public string PermanentCity { get; set; }
        public string PermanentState { get; set; }
        public string PermanentPincode { get; set; }
        
        public string CommunicationAddress { get; set; }
        public string CommunicationCity { get; set; }
        public string CommunicationState { get; set; }
        public string CommunicationPincode { get; set; }

        // --- Previous School Details ---
        public string PreviousSchoolName { get; set; }
        public string PreviousBoard { get; set; }
        public string PreviousClass { get; set; }
        public string TransferCertificateNo { get; set; }
        public DateTime? TransferCertificateDate { get; set; }
        public string ReasonForLeaving { get; set; }

        // --- Documents & Photos ---
        public string StudentPhotoUrl { get; set; }
        public string FatherPhotoUrl { get; set; }
        public string MotherPhotoUrl { get; set; }

        public string DocumentsJson { get; set; } // Stores URLs of uploaded docs or verification/JSON

        // --- Audit ---
        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
        public DateTime? UpdatedAt { get; set; }
        public string CreatedBy { get; set; } // UserId
    }
}
