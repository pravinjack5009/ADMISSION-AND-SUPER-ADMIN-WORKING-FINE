using System;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace SchoolERP.Core.Entities
{
    public class SchoolModule
    {
        [Key]
        public int Id { get; set; }

        public Guid SchoolId { get; set; }

        [Required]
        [StringLength(100)]
        public string ModuleName { get; set; } // e.g. "Transport", "Library"

        public bool IsEnabled { get; set; } = true;

        // Navigation
        [ForeignKey("SchoolId")]
        public School School { get; set; }
    }
}
