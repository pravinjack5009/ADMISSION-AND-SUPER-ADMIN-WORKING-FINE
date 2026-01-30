using System;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace SchoolERP.Core.Entities
{
    public class BonafideCertificate : BaseEntity
    {
        [Key]
        public Guid BonafideCertificateId { get; set; }

        public Guid StudentId { get; set; }
        [ForeignKey("StudentId")]
        public virtual StudentMaster Student { get; set; }

        public int AcademicYearId { get; set; }
        [ForeignKey("AcademicYearId")]
        public virtual AcademicYear AcademicYear { get; set; }

        public int ClassId { get; set; }
        [ForeignKey("ClassId")]
        public virtual ClassMaster Class { get; set; }

        public int? SectionId { get; set; }
        [ForeignKey("SectionId")]
        public virtual SectionMaster Section { get; set; }

        [Required]
        public string CertificateNo { get; set; }

        [Required]
        public DateTime IssueDate { get; set; }

        public string Purpose { get; set; }
        public string Remarks { get; set; }
    }
}
