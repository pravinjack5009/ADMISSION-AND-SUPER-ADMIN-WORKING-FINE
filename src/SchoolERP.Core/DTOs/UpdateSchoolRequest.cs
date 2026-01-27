using System.ComponentModel.DataAnnotations;

namespace SchoolERP.Core.DTOs
{
    public class UpdateSchoolRequest
    {
        [Required]
        public string SchoolName { get; set; }

        public string Address { get; set; }

        [Required]
        [EmailAddress]
        public string PrimaryContactEmail { get; set; }
    }
}
