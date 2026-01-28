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
        public DbSet<StudentMaster> StudentMasters { get; set; }

        // Admission Masters
        public DbSet<AcademicYear> AcademicYears { get; set; }
        public DbSet<ClassMaster> ClassMasters { get; set; }
        public DbSet<SectionMaster> SectionMasters { get; set; }
        
        // Common Lookups
        public DbSet<MasterCategory> MasterCategories { get; set; }
        public DbSet<CasteCategory> CasteCategories { get; set; }
        public DbSet<MasterCaste> MasterCastes { get; set; }
        public DbSet<MasterReligion> MasterReligions { get; set; }
        public DbSet<MasterDocument> MasterDocuments { get; set; }
        public DbSet<MasterReference> MasterReferences { get; set; }
        public DbSet<MasterSource> MasterSources { get; set; }

        public DbSet<ClassCategoryMapping> ClassCategoryMappings { get; set; }
        public DbSet<ReligionCasteCategoryMapping> ReligionCasteCategoryMappings { get; set; }
        public DbSet<ClassWorkingDays> ClassWorkingDays { get; set; }
        public DbSet<StudentAcademicHistory> StudentAcademicHistories { get; set; }

        // Phase 7: Class Teacher & Attendance Privileges
        public DbSet<StaffMaster> StaffMasters { get; set; }
        public DbSet<SubjectMaster> SubjectMasters { get; set; }
        public DbSet<ClassTeacherMapping> ClassTeacherMappings { get; set; }
        public DbSet<SubjectTeacherMapping> SubjectTeacherMappings { get; set; }

        // Phase 8: Core Admission
        public DbSet<StudentDocument> StudentDocuments { get; set; }
        public DbSet<FeeConcession> FeeConcessions { get; set; }
        
        // Phase 9: Access
        // (Removed duplicate)

        // Phase 10: TC Management
        public DbSet<StudentTransferCertificate> StudentTransferCertificates { get; set; }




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




            // Class-Section Relationship
            builder.Entity<SectionMaster>()
                 .HasOne(s => s.Class)
                 .WithMany(c => c.Sections)
                 .HasForeignKey(s => s.ClassId)
                 .OnDelete(DeleteBehavior.Restrict);

            // MasterCaste-Category Relationship
            builder.Entity<MasterCaste>()
                .HasOne(c => c.Category)
                .WithMany()
                .HasForeignKey(c => c.CategoryId)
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

            // Dependent Masters Configurations
            builder.Entity<ClassCategoryMapping>()
                .HasOne(x => x.Section)
                .WithMany()
                .HasForeignKey(x => x.SectionId)
                .OnDelete(DeleteBehavior.Restrict);

            builder.Entity<ClassWorkingDays>()
                .HasOne(x => x.Section)
                .WithMany()
                .HasForeignKey(x => x.SectionId)
                .OnDelete(DeleteBehavior.Restrict); // Prevent cycles with Class/AcademicYear

            // Student Academic History
            builder.Entity<StudentAcademicHistory>()
                .HasOne(x => x.Student)
                .WithMany()
                .HasForeignKey(x => x.StudentId)
                .OnDelete(DeleteBehavior.Cascade); // If student is deleted, history goes too (rare)

            builder.Entity<StudentAcademicHistory>()
                .HasOne(x => x.AcademicYear)
                .WithMany()
                .HasForeignKey(x => x.AcademicYearId)
                .OnDelete(DeleteBehavior.Restrict);

            builder.Entity<StudentAcademicHistory>()
                .HasOne(x => x.Class)
                .WithMany()
                .HasForeignKey(x => x.ClassId)
                .OnDelete(DeleteBehavior.Restrict);

            builder.Entity<StudentAcademicHistory>()
                .HasOne(x => x.Section)
                .WithMany()
                .HasForeignKey(x => x.SectionId)
                .OnDelete(DeleteBehavior.Restrict);


            // Class Teacher Mapping (Unique per Section+Year)
            builder.Entity<ClassTeacherMapping>()
                .HasIndex(x => new { x.AcademicYearId, x.ClassId, x.SectionId }).IsUnique();

            builder.Entity<ClassTeacherMapping>()
                .HasOne(x => x.Staff)
                .WithMany()
                .HasForeignKey(x => x.StaffId)
                .OnDelete(DeleteBehavior.Restrict);

             builder.Entity<ClassTeacherMapping>()
                .HasOne(x => x.Section)
                .WithMany()
                .HasForeignKey(x => x.SectionId)
                .OnDelete(DeleteBehavior.Restrict);

            // Subject Teacher Mapping
             builder.Entity<SubjectTeacherMapping>()
                .HasOne(x => x.Staff)
                .WithMany()
                .HasForeignKey(x => x.StaffId)
                .OnDelete(DeleteBehavior.Restrict);

            builder.Entity<SubjectTeacherMapping>()
                .HasOne(x => x.Section)
                .WithMany()
                .HasForeignKey(x => x.SectionId)
                .OnDelete(DeleteBehavior.Restrict);

            builder.Entity<SubjectTeacherMapping>()
                .HasOne(x => x.Subject)
                .WithMany()
                .HasForeignKey(x => x.SubjectId)
                .OnDelete(DeleteBehavior.Restrict);

            // Phase 8: Student Admission Relationships
            // Prevent cycles for lookup tables
            builder.Entity<StudentMaster>()
                .HasOne(s => s.Religion)
                .WithMany()
                .HasForeignKey(s => s.ReligionId)
                .OnDelete(DeleteBehavior.Restrict);

             builder.Entity<StudentMaster>()
                .HasOne(s => s.CasteCategory)
                .WithMany()
                .HasForeignKey(s => s.CasteCategoryId)
                .OnDelete(DeleteBehavior.Restrict);

             builder.Entity<StudentMaster>()
                .HasOne(s => s.Caste)
                .WithMany()
                .HasForeignKey(s => s.CasteId)
                .OnDelete(DeleteBehavior.Restrict);

             builder.Entity<StudentMaster>()
                .HasOne(s => s.StudentCategory)
                .WithMany()
                .HasForeignKey(s => s.StudentCategoryId)
                .OnDelete(DeleteBehavior.Restrict);

             builder.Entity<StudentMaster>()
                .HasOne(s => s.FeeConcession)
                .WithMany()
                .HasForeignKey(s => s.FeeConcessionId)
                .OnDelete(DeleteBehavior.SetNull); // Allow null if concession removed? Or restrict. SetNull seems safer for non-critical link.

             builder.Entity<StudentDocument>()
                .HasOne(d => d.DocumentType)
                .WithMany()
                .HasForeignKey(d => d.DocumentTypeId)
                .OnDelete(DeleteBehavior.Restrict);

            // Phase 10: TC Configuration
            builder.Entity<StudentTransferCertificate>()
                .HasIndex(t => t.TCNumber).IsUnique();

            builder.Entity<StudentTransferCertificate>()
                .HasOne(t => t.Student)
                .WithMany()
                .HasForeignKey(t => t.StudentId)
                .OnDelete(DeleteBehavior.Restrict); // Keep TC even if student deleted? Or Cascade? Restrict is safer.

            // FeeConcession Configuration
            builder.Entity<FeeConcession>()
                .Property(p => p.Percentage)
                .HasColumnType("decimal(18,2)");


        }
    }
}
