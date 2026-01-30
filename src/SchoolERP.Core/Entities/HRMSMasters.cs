using System;

namespace SchoolERP.Core.Entities
{
    // ----------------------
    //  HRMS Masters
    // ----------------------

    public class MasterDepartment : BaseEntity
    {
        public Guid SchoolId { get; set; }
        public string DepartmentName { get; set; } // Teaching, Admin, Accounts
    }

    public class MasterDesignation : BaseEntity
    {
        public Guid SchoolId { get; set; }
        public string DesignationName { get; set; } // Principal, Teacher, Clerk
        public int? DepartmentId { get; set; } // Optional link to Department
    }

    public class HRMasterRole : BaseEntity
    {
        public Guid SchoolId { get; set; }
        public string RoleName { get; set; } // Teaching Staff, Non-Teaching, Admin
    }

    public class MasterGender : BaseEntity
    {
        public Guid SchoolId { get; set; }
        public string GenderName { get; set; } // Male, Female, Other
    }

    public class MasterQualification : BaseEntity
    {
        public Guid SchoolId { get; set; }
        public string QualificationName { get; set; } // B.Ed, M.Sc, PhD
    }

    public class MasterEmploymentType : BaseEntity
    {
        public Guid SchoolId { get; set; }
        public string TypeName { get; set; } // Permanent, Contract, Probation
    }

    public class MasterLeaveType : BaseEntity
    {
        public Guid SchoolId { get; set; }
        public string LeaveName { get; set; } // CL, EL, SL
        public int DefaultDays { get; set; } // Default annual quota
    }
}
