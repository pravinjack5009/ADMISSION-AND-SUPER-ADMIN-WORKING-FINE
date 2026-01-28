using System;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace SchoolERP.Core.Entities
{
    public class StudentTransferCertificate : BaseEntity
    {
        [Required]
        public Guid StudentId { get; set; }
        
        [ForeignKey("StudentId")]
        public StudentMaster Student { get; set; }

        [Required]
        [MaxLength(50)]
        public string TCNumber { get; set; } // e.g. TC/2026/001

        [Required]
        public DateTime DateOfApplication { get; set; } = DateTime.UtcNow;

        [Required]
        public DateTime DateOfIssue { get; set; } = DateTime.UtcNow;

        [Required]
        public string ReasonForLeaving { get; set; }

        public string Conduct { get; set; } // e.g. "Good"
        public string LastClassStudied { get; set; }
        
        public bool IsPromoted { get; set; }
        public bool DuesCleared { get; set; }
        
        public string Remarks { get; set; }
    }
}
