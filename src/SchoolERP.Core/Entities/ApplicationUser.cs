using Microsoft.AspNetCore.Identity;
using SchoolERP.Core.Enums;
using System;
using System.Collections.Generic;

namespace SchoolERP.Core.Entities
{
    public class ApplicationUser : IdentityUser
    {
        public UserType UserType { get; set; }
        public bool IsActive { get; set; } = true;
        public Guid? SchoolId { get; set; } // Nullable for SuperAdmin
        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

        // Navigation Properties
        public virtual ICollection<StudentLogin> StudentLogins { get; set; }
        public virtual ICollection<EmployeeLogin> EmployeeLogins { get; set; }
        public virtual ICollection<ParentLogin> ParentLogins { get; set; }
    }
}
