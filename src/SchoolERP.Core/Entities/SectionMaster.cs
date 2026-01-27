using System;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace SchoolERP.Core.Entities
{
    public class SectionMaster
    {
        [Key]
        public Guid SectionId { get; set; } = Guid.NewGuid();

        [Required]
        public Guid ClassId { get; set; }

        [ForeignKey("ClassId")]
        public ClassMaster Class { get; set; }

        [Required]
        public string SectionName { get; set; } // e.g. "A", "B", "Rose"

        public int MaxStrength { get; set; } = 40;

        public bool IsActive { get; set; } = true;
    }
}
