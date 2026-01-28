using System;
using System.ComponentModel.DataAnnotations;

namespace SchoolERP.Core.Entities
{
    public class SubjectMaster : BaseEntity
    {
        public Guid SchoolId { get; set; }

        [Required]
        public string SubjectName { get; set; } // Mathematics, English

        public string SubjectCode { get; set; } // MAT101

    }
}
