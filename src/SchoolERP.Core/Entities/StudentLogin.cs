using System;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace SchoolERP.Core.Entities
{
    public class StudentLogin : BaseEntity
    {
        public Guid StudentId { get; set; }
        [ForeignKey("StudentId")]
        public StudentMaster Student { get; set; }

        public string UserId { get; set; } // AspNetUsers Id
        [ForeignKey("UserId")]
        public ApplicationUser User { get; set; }

        public Guid SchoolId { get; set; }
    }
}
