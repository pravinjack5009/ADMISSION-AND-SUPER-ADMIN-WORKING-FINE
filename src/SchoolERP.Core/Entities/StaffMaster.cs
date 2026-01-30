using System;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace SchoolERP.Core.Entities
{
    public class StaffMaster : BaseEntity
    {
        public Guid SchoolId { get; set; }

        [Required]
        [StringLength(20)]
        public string StaffCode { get; set; } // Auto-generated e.g. EMP-2025-001

        [Required]
        [StringLength(100)]
        public string StaffName { get; set; }

        [StringLength(20)]
        public string Gender { get; set; } // Male, Female, Other
        
        public DateTime? DateOfBirth { get; set; }
        public DateTime? DateOfJoining { get; set; }

        // FKs to HR Masters
        public int? DepartmentId { get; set; }
        [ForeignKey("DepartmentId")]
        public virtual MasterDepartment Department { get; set; }

        public int? DesignationId { get; set; }
         [ForeignKey("DesignationId")]
        public virtual MasterDesignation Designation { get; set; }

        public int? QualificationId { get; set; }
         [ForeignKey("QualificationId")]
        public virtual MasterQualification Qualification { get; set; }

        public int? EmploymentTypeId { get; set; }
         [ForeignKey("EmploymentTypeId")]
        public virtual MasterEmploymentType EmploymentType { get; set; }

        // Contact & Address
        [StringLength(15)]
        public string Mobile { get; set; }
        
        [StringLength(100)]
        public string Email { get; set; }
        
        public string CurrentAddress { get; set; }
        public string PermanentAddress { get; set; }

        public string AadhaarNo { get; set; }
        public string PanNo { get; set; }

        // Status & Media
        public int Status { get; set; } = 0; // 0=Draft, 1=Active, 2=Inactive, 3=Suspended
        
        public string ProfilePhotoPath { get; set; } // URL/Path to file
        public string DocumentPaths { get; set; } // JSON string of uploaded doc paths e.g. {"Aadhaar": "path", "Degree": "path"}
    }
}
