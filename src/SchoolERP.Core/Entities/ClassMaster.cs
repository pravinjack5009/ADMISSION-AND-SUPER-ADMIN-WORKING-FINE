using System;
using System.Collections.Generic;

namespace SchoolERP.Core.Entities
{
    public class ClassMaster : BaseEntity
    {
        public Guid SchoolId { get; set; }
        public string ClassName { get; set; } // e.g. "I", "X"
        public int Order { get; set; } // For sorting: 1, 2, 10
        
        // Navigation
        public ICollection<SectionMaster> Sections { get; set; }
    }
}
