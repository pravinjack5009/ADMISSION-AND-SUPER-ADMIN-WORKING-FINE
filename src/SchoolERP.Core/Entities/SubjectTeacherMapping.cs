using System;
using System.ComponentModel.DataAnnotations.Schema;

namespace SchoolERP.Core.Entities
{
    public class SubjectTeacherMapping : BaseEntity
    {
        public Guid SchoolId { get; set; }

        public int AcademicYearId { get; set; }
        [ForeignKey("AcademicYearId")]
        public AcademicYear AcademicYear { get; set; }

        public int ClassId { get; set; }
        [ForeignKey("ClassId")]
        public ClassMaster Class { get; set; }

        public int SectionId { get; set; }
        [ForeignKey("SectionId")]
        public SectionMaster Section { get; set; }

        public int SubjectId { get; set; }
        [ForeignKey("SubjectId")]
        public SubjectMaster Subject { get; set; }

        public int StaffId { get; set; }
        [ForeignKey("StaffId")]
        public StaffMaster Staff { get; set; }
    }
}
