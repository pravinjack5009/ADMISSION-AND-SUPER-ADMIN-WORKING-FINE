using System;
using System.ComponentModel.DataAnnotations.Schema;

namespace SchoolERP.Core.Entities
{
    public class ClassCategoryMapping : BaseEntity
    {
        public Guid SchoolId { get; set; }

        public int AcademicYearId { get; set; }
        [ForeignKey("AcademicYearId")]
        public AcademicYear AcademicYear { get; set; }

        public int CategoryId { get; set; }
        [ForeignKey("CategoryId")]
        public MasterCategory Category { get; set; }

        public int ClassId { get; set; }
        [ForeignKey("ClassId")]
        public ClassMaster Class { get; set; }

        public int? SectionId { get; set; }
        [ForeignKey("SectionId")]
        public SectionMaster Section { get; set; }
    }

    public class ReligionCasteCategoryMapping : BaseEntity
    {
        public Guid SchoolId { get; set; }

        public int ReligionId { get; set; }
        [ForeignKey("ReligionId")]
        public MasterReligion Religion { get; set; }

        public int CasteCategoryId { get; set; } // e.g. SC, ST
        [ForeignKey("CasteCategoryId")]
        public CasteCategory CasteCategory { get; set; }
    }

    public class ClassWorkingDays : BaseEntity
    {
        public Guid SchoolId { get; set; }

        public int AcademicYearId { get; set; }
        [ForeignKey("AcademicYearId")]
        public AcademicYear AcademicYear { get; set; }

        public int ClassId { get; set; }
        [ForeignKey("ClassId")]
        public ClassMaster Class { get; set; }

        public int? SectionId { get; set; }
        [ForeignKey("SectionId")]
        public SectionMaster Section { get; set; }

        public int Month { get; set; } // 1-12
        public int Year { get; set; }
        public int WorkingDays { get; set; }
    }
}
