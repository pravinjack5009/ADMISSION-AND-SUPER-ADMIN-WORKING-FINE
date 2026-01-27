namespace SchoolERP.Core.Entities
{
    public class StudentLogin
    {
        public int Id { get; set; }
        public string UserId { get; set; }
        public int StudentId { get; set; } // Foreign Key to actual Student Table (to be created later)

        public virtual ApplicationUser User { get; set; }
    }
}
