using Microsoft.AspNetCore.Identity;
using System.Collections.Generic;

namespace SchoolERP.Core.Entities
{
    public class ApplicationRole : IdentityRole
    {
        public string Description { get; set; }
        public bool IsSystemRole { get; set; }
        public int? SchoolId { get; set; }

        public virtual ICollection<RolePermission> Permissions { get; set; }
    }
}
