using System;

namespace SchoolERP.Core.Entities
{
    public class SectionMaster : BaseEntity
    {
        public int ClassId { get; set; }
        public ClassMaster Class { get; set; }
        
        public string SectionName { get; set; } // e.g. "A", "B"
    }
}
