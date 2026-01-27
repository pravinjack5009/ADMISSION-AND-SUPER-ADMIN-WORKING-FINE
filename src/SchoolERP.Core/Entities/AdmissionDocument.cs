using System;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace SchoolERP.Core.Entities
{
    public class AdmissionDocument
    {
        [Key]
        public int Id { get; set; }

        public Guid AdmissionId { get; set; }
        
        [ForeignKey("AdmissionId")]
        public virtual StudentAdmission Admission { get; set; }

        [Required]
        public string DocumentType { get; set; } // e.g. "BirthCertificate", "Aadhar", "MarksCard"

        public string FileName { get; set; }
        public string FilePath { get; set; } // path to storage

        public bool IsVerified { get; set; } = false;
        public DateTime UploadedAt { get; set; } = DateTime.Now;
    }
}
