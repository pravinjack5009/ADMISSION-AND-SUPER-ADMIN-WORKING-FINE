namespace SchoolERP.Core.Entities
{
    public class ParentLogin
    {
        public int Id { get; set; }
        public string UserId { get; set; }
        public int ParentProfileId { get; set; } // Foreign Key to Parent Table

        public virtual ApplicationUser User { get; set; }
    }
}
