using System;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace SchoolERP.Core.Entities
{
    public class StudentAttendance : BaseEntity
    {
        [Required]
        public Guid SchoolId { get; set; }

        [Required]
        public Guid StudentId { get; set; }
        [ForeignKey("StudentId")]
        public StudentMaster Student { get; set; }

        [Required]
        public int AcademicYearId { get; set; }
        [ForeignKey("AcademicYearId")]
        public AcademicYear AcademicYear { get; set; }

        [Required]
        public int ClassId { get; set; }
        [ForeignKey("ClassId")]
        public ClassMaster Class { get; set; }

        public int? SectionId { get; set; }
        [ForeignKey("SectionId")]
        public SectionMaster Section { get; set; }

        [Required]
        public DateTime AttendanceDate { get; set; }

        // Present, Absent, Leave, Late, HalfDay
        [Required]
        [MaxLength(20)]
        public string Status { get; set; }

        public string Remarks { get; set; }
    }
}
