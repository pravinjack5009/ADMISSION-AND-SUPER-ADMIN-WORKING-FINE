namespace SchoolERP.Core.Entities
{
    public class RolePermission
    {
        public int Id { get; set; }
        public string RoleId { get; set; }
        public string PermissionKey { get; set; } // e.g., "FEE_VIEW"
        public bool CanView { get; set; }
        public bool CanAdd { get; set; }
        public bool CanEdit { get; set; }
        public bool CanDelete { get; set; }

        public virtual ApplicationRole Role { get; set; }
    }
}
