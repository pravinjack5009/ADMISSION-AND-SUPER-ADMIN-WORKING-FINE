using System;

namespace SchoolERP.Core.Entities
{
    public class AcademicYear : BaseEntity
    {
        public Guid SchoolId { get; set; }
        public string YearName { get; set; } // e.g. "2025-2026"
        public DateTime StartDate { get; set; }
        public DateTime EndDate { get; set; }
        public bool IsCurrent { get; set; }
    }
}
