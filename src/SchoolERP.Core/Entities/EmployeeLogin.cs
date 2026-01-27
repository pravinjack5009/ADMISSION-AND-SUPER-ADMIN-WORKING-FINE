namespace SchoolERP.Core.Entities
{
    public class EmployeeLogin
    {
        public int Id { get; set; }
        public string UserId { get; set; }
        public int EmployeeId { get; set; } // Foreign Key to Employee Table

        public virtual ApplicationUser User { get; set; }
    }
}
