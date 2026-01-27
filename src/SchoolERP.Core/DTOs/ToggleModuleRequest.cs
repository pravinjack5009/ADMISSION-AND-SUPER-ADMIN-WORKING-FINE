using System.ComponentModel.DataAnnotations;

namespace SchoolERP.Core.DTOs
{
    public class ToggleModuleRequest
    {
        [Required]
        public string ModuleName { get; set; }

        public bool IsEnabled { get; set; }
    }
}
