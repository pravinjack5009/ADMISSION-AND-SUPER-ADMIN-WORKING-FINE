using System.ComponentModel.DataAnnotations;

namespace SchoolERP.Core.DTOs
{
    public class CreateSchoolRequest
    {
        [Required]
        public string SchoolName { get; set; }

        [Required]
        public string SchoolCode { get; set; }

        public string Address { get; set; }

        [Required]
        [EmailAddress]
        public string PrimaryContactEmail { get; set; }

        [Required]
        public string AdminUsername { get; set; }

        [Required]
        public string AdminPassword { get; set; }
    }
}
