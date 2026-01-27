using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;

namespace SchoolERP.Core.Entities
{
    public class School
    {
        [Key]
        public Guid SchoolId { get; set; } = Guid.NewGuid();

        [Required]
        [StringLength(200)]
        public string SchoolName { get; set; }

        [Required]
        [StringLength(50)]
        public string SchoolCode { get; set; } // Unique Shortcode e.g. "FWIS01"

        public string Address { get; set; }
        public string PrimaryContactEmail { get; set; }
        
        public bool IsActive { get; set; } = true;
        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

        // Navigation Properties
        public ICollection<SchoolModule> Modules { get; set; }
        public ICollection<ApplicationUser> Users { get; set; }
    }
}
