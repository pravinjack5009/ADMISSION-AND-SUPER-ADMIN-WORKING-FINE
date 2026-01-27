using System.ComponentModel.DataAnnotations;

namespace SchoolERP.Core.DTOs
{
    public class ResetSchoolAdminPasswordRequest
    {
        [Required]
        [MinLength(6)]
        public string NewPassword { get; set; }
    }
}
