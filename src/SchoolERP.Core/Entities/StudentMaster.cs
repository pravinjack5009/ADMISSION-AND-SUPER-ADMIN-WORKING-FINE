using System;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using System.Collections.Generic;

namespace SchoolERP.Core.Entities
{
    public class StudentMaster
    {
        [Key]
        public Guid StudentId { get; set; }

        [Required]
        public Guid SchoolId { get; set; }
        
        [ForeignKey("SchoolId")]
        public School School { get; set; }

        // public Guid AdmissionId { get; set; }
        // [ForeignKey("AdmissionId")]
        // public StudentAdmission Admission { get; set; }

        public string AdmissionNo { get; set; } // The permanent register number


        // Academic Link
        public int? AcademicYearId { get; set; }
        [ForeignKey("AcademicYearId")]
        public AcademicYear AcademicYearObj { get; set; }
        public string AcademicYear { get; set; } // Denormalized for easy access

        public int? ClassId { get; set; }
        [ForeignKey("ClassId")]
        public ClassMaster Class { get; set; }
        public string ClassName { get; set; } // Denormalized

        public int? SectionId { get; set; }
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

        // Social Details
        public int? ReligionId { get; set; }
        [ForeignKey("ReligionId")]
        public MasterReligion Religion { get; set; }

        public int? CasteCategoryId { get; set; }
        [ForeignKey("CasteCategoryId")]
        public CasteCategory CasteCategory { get; set; }

        public int? CasteId { get; set; }
        [ForeignKey("CasteId")]
        public MasterCaste Caste { get; set; }

        public int? StudentCategoryId { get; set; } // Regular, RTE, Staff Child
        [ForeignKey("StudentCategoryId")]
        public MasterCategory StudentCategory { get; set; } // Reusing generic MasterCategory? Or should be distinct?
        // Using generic as per current schema, but logic will filter by type if discriminators added later.

        public int? FeeConcessionId { get; set; }
        [ForeignKey("FeeConcessionId")]
        public FeeConcession FeeConcession { get; set; }


        // Workflow
        // 0=Draft, 1=Submitted, 2=Approved, 3=Rejected
        public int AdmissionStatus { get; set; } = 0; 
        
        public ICollection<StudentDocument> Documents { get; set; }

        public bool IsActive { get; set; } = true;
        public bool IsTCIssued { get; set; } = false; // Separates TC students from active ones
        public DateTime EnrollmentDate { get; set; } = DateTime.UtcNow;
    }
}
