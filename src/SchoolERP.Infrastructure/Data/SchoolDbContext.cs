using Microsoft.AspNetCore.Identity.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore;
using SchoolERP.Core.Entities;

namespace SchoolERP.Infrastructure.Data
{
    public class SchoolDbContext : IdentityDbContext<ApplicationUser, ApplicationRole, string>
    {
        public SchoolDbContext(DbContextOptions<SchoolDbContext> options) : base(options)
        {
        }

        public DbSet<RolePermission> RolePermissions { get; set; }
        public DbSet<StudentLogin> StudentLogins { get; set; }
        public DbSet<EmployeeLogin> EmployeeLogins { get; set; }
        public DbSet<ParentLogin> ParentLogins { get; set; }
        public DbSet<School> Schools { get; set; }
        public DbSet<SchoolModule> SchoolModules { get; set; }
        public DbSet<AuditLog> AuditLogs { get; set; }
        public DbSet<StudentAdmission> StudentAdmissions { get; set; }
        public DbSet<StudentMaster> StudentMasters { get; set; }
        public DbSet<AcademicYear> AcademicYears { get; set; }
        public DbSet<ClassMaster> ClassMasters { get; set; }
        public DbSet<SectionMaster> SectionMasters { get; set; }
        public DbSet<AdmissionDocument> AdmissionDocuments { get; set; }

        protected override void OnModelCreating(ModelBuilder builder)
        {
            base.OnModelCreating(builder);

            // Rename Identity Tables
            builder.Entity<ApplicationUser>().ToTable("Users");
            builder.Entity<ApplicationRole>().ToTable("Roles");
            builder.Entity<Microsoft.AspNetCore.Identity.IdentityUserRole<string>>().ToTable("UserRoles");
            builder.Entity<Microsoft.AspNetCore.Identity.IdentityUserClaim<string>>().ToTable("UserClaims");
            builder.Entity<Microsoft.AspNetCore.Identity.IdentityUserLogin<string>>().ToTable("UserLogins");
            builder.Entity<Microsoft.AspNetCore.Identity.IdentityRoleClaim<string>>().ToTable("RoleClaims");
            builder.Entity<Microsoft.AspNetCore.Identity.IdentityUserToken<string>>().ToTable("UserTokens");

            // RolePermission Configuration
            builder.Entity<RolePermission>(entity =>
            {
                entity.ToTable("RolePermissions");
                entity.HasKey(e => e.Id);
                entity.HasOne(d => d.Role)
                    .WithMany(p => p.Permissions)
                    .HasForeignKey(d => d.RoleId)
                    .OnDelete(DeleteBehavior.Cascade);
            });

            builder.Entity<SchoolModule>()
                .HasIndex(m => new { m.SchoolId, m.ModuleName }).IsUnique();

            // StudentMaster configurations to prevent Cascade Cycles
            builder.Entity<StudentMaster>()
                .HasOne(s => s.School)
                .WithMany()
                .HasForeignKey(s => s.SchoolId)
                .OnDelete(DeleteBehavior.Restrict);

            builder.Entity<StudentMaster>()
                .HasOne(s => s.Admission)
                .WithOne() // Assuming One-to-One: One Admission -> One Master
                .HasForeignKey<StudentMaster>(s => s.AdmissionId)
                .OnDelete(DeleteBehavior.Restrict);

            // StudentLogin Configuration
            builder.Entity<StudentLogin>(entity =>
            {
                entity.ToTable("StudentLogins");
                entity.HasOne(d => d.User)
                    .WithMany(p => p.StudentLogins)
                    .HasForeignKey(d => d.UserId)
                    .OnDelete(DeleteBehavior.Cascade);
            });

            // EmployeeLogin Configuration
            builder.Entity<EmployeeLogin>(entity =>
            {
                entity.ToTable("EmployeeLogins");
                entity.HasOne(d => d.User)
                    .WithMany(p => p.EmployeeLogins)
                    .HasForeignKey(d => d.UserId)
                    .OnDelete(DeleteBehavior.Cascade);
            });

            // ParentLogin Configuration
            builder.Entity<ParentLogin>(entity =>
            {
                entity.ToTable("ParentLogins");
                entity.HasOne(d => d.User)
                    .WithMany(p => p.ParentLogins)
                    .HasForeignKey(d => d.UserId)
                    .OnDelete(DeleteBehavior.Cascade);
            });
        }
    }
}
