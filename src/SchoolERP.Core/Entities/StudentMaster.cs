using System;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace SchoolERP.Core.Entities
{
    public class StudentMaster
    {
        [Key]
        public Guid StudentId { get; set; } = Guid.NewGuid();

        [Required]
        public Guid SchoolId { get; set; }
        
        [ForeignKey("SchoolId")]
        public School School { get; set; }

        public Guid AdmissionId { get; set; }
        [ForeignKey("AdmissionId")]
        public StudentAdmission Admission { get; set; }

        public string AdmissionNo { get; set; } // The permanent register number

        // Academic Link
        public Guid? AcademicYearId { get; set; }
        [ForeignKey("AcademicYearId")]
        public AcademicYear AcademicYearObj { get; set; }
        public string AcademicYear { get; set; } // Denormalized for easy access

        public Guid? ClassId { get; set; }
        [ForeignKey("ClassId")]
        public ClassMaster Class { get; set; }
        public string ClassName { get; set; } // Denormalized

        public Guid? SectionId { get; set; }
        [ForeignKey("SectionId")]
        public SectionMaster Section { get; set; }
        public string SectionName { get; set; } // Denormalized

        public int? RollNo { get; set; }

        // Personal Details (Duplicated from Admission for independence/history)
        public string FirstName { get; set; }
        public string LastName { get; set; }
        public DateTime DateOfBirth { get; set; }
        public string Gender { get; set; }
        public string FatherName { get; set; }
        public string MotherName { get; set; }
        public string Mobile { get; set; }
        public string Email { get; set; }

        public string StudentPhotoUrl { get; set; }

        public bool IsActive { get; set; } = true;
        public DateTime EnrollmentDate { get; set; } = DateTime.UtcNow;
    }
}
