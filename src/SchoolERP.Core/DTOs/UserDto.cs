namespace SchoolERP.Core.DTOs
{
    public class UserDto
    {
        public string Username { get; set; }
        public string Token { get; set; }
        public string UserType { get; set; }
        public string SchoolName { get; set; }
        public System.Collections.Generic.List<string> EnabledModules { get; set; }
    }
}
