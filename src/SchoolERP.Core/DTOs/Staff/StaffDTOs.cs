using System;

namespace SchoolERP.Core.DTOs.Staff
{
    public class StaffRegisterDto
    {
        public string StaffName { get; set; }
        public string Gender { get; set; }
        public DateTime? DateOfBirth { get; set; }
        public DateTime? DateOfJoining { get; set; }
        
        public int? DepartmentId { get; set; }
        public int? DesignationId { get; set; }
        public int? QualificationId { get; set; }
        public int? EmploymentTypeId { get; set; }

        public string Mobile { get; set; }
        public string Email { get; set; }
        
        public string CurrentAddress { get; set; }
        public string PermanentAddress { get; set; }
        public string AadhaarNo { get; set; }
        public string PanNo { get; set; }

        public int Status { get; set; } = 0; // Default to Draft
        public string ProfilePhotoPath { get; set; }
        public string DocumentPaths { get; set; }
    }

    public class StaffDto : StaffRegisterDto
    {
        public int Id { get; set; }
        public string StaffCode { get; set; }
        
        // Lookup Names
        public string DepartmentName { get; set; }
        public string DesignationName { get; set; }
        public string QualificationName { get; set; }
        public string EmploymentTypeName { get; set; }
    }
}
