using System;

namespace SchoolERP.Core.Entities
{
    // ----------------------
    //  Generic Master Structure
    // ----------------------

    public class MasterCategory : BaseEntity
    {
        public Guid SchoolId { get; set; }
        public string CategoryName { get; set; } // Primary, High School
    }

    public class CasteCategory : BaseEntity
    {
        public Guid SchoolId { get; set; }
        public string CategoryName { get; set; } // SC, ST, OBC, General
    }

    public class MasterCaste : BaseEntity
    {
        public Guid SchoolId { get; set; }
        public string CasteName { get; set; }
        public int? CategoryId { get; set; } // Link to CasteCategory if needed
        public CasteCategory Category { get; set; }
    }

    public class MasterReligion : BaseEntity
    {
        public Guid SchoolId { get; set; }
        public string ReligionName { get; set; } // Hindu, Muslim
    }

    public class MasterDocument : BaseEntity
    {
        public Guid SchoolId { get; set; }
        public string DocumentName { get; set; } // Aadhar, TC
        public bool IsMandatory { get; set; }
    }
    
    public class MasterReference : BaseEntity
    {
         public Guid SchoolId { get; set; }
         public string ReferenceName { get; set; } // Friend, Relative
    }

    public class MasterSource : BaseEntity
    {
         public Guid SchoolId { get; set; }
         public string SourceName { get; set; } // Newspaper, Social Media
    }
}
