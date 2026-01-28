using System;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace SchoolERP.Core.Entities
{
    public class StudentAcademicHistory : BaseEntity
    {
        public Guid SchoolId { get; set; }

        public Guid StudentId { get; set; }
        [ForeignKey("StudentId")]
        public StudentMaster Student { get; set; }

        public int AcademicYearId { get; set; }
        [ForeignKey("AcademicYearId")]
        public AcademicYear AcademicYear { get; set; }

        public int ClassId { get; set; }
        [ForeignKey("ClassId")]
        public ClassMaster Class { get; set; }

        public int? SectionId { get; set; }
        [ForeignKey("SectionId")]
        public SectionMaster Section { get; set; }

        public int? RollNo { get; set; }

        public string ResultStatus { get; set; } // Promoted, Detained, New, etc.
        public string Remarks { get; set; }

        public DateTime RecordDate { get; set; } = DateTime.UtcNow;
    }
}
