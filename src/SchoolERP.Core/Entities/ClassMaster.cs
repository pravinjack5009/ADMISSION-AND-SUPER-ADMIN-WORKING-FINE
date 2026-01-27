using System;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using System.Collections.Generic;

namespace SchoolERP.Core.Entities
{
    public class ClassMaster
    {
        [Key]
        public Guid ClassId { get; set; } = Guid.NewGuid();

        [Required]
        public Guid SchoolId { get; set; }

        [ForeignKey("SchoolId")]
        public School School { get; set; }

        [Required]
        public string ClassName { get; set; } // e.g. "I", "X", "LKG"

        public int DisplayOrder { get; set; } // For sorting (e.g. 1 for LKG, 2 for UKG, 3 for I)

        public bool IsActive { get; set; } = true;

        // Navigation property for sections
        public ICollection<SectionMaster> Sections { get; set; }
    }
}
