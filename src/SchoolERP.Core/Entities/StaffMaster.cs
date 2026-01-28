using System;
using System.ComponentModel.DataAnnotations;

namespace SchoolERP.Core.Entities
{
    public class StaffMaster : BaseEntity
    {
        public Guid SchoolId { get; set; }

        [Required]
        public string StaffName { get; set; }

        public string StaffCode { get; set; } // Employee ID

        public string Designation { get; set; }

        public string Mobile { get; set; }
        public string Email { get; set; }

    }
}
