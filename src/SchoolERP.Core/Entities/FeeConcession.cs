using System;

namespace SchoolERP.Core.Entities
{
    public class FeeConcession : BaseEntity
    {
        public Guid SchoolId { get; set; }
        public string ConcessionName { get; set; } // e.g. Sibling Discount, Staff Child
        public decimal Percentage { get; set; }
    }
}
