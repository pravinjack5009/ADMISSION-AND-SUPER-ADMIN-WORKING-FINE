using SchoolERP.Core.Enums;
using System.ComponentModel.DataAnnotations;

namespace SchoolERP.Core.DTOs
{
    public class RegisterDto
    {
        [Required]
        public string Username { get; set; }

        [Required]
        public string Email { get; set; }

        [Required]
        public string Password { get; set; }

        public UserType UserType { get; set; } = UserType.Staff;
    }
}
