using System;
using System.ComponentModel.DataAnnotations.Schema;

namespace SchoolERP.Core.Entities
{
    public class StudentDocument : BaseEntity
    {
        public Guid StudentId { get; set; }
        // [ForeignKey("StudentId")] 
        // Managed by Collection in StudentMaster to avoid cycles, or standard FK here.
        
        public int DocumentTypeId { get; set; }
        [ForeignKey("DocumentTypeId")]
        public MasterDocument DocumentType { get; set; }

        public string DocumentPath { get; set; } // Path/URL
        public bool IsVerified { get; set; }
    }
}
