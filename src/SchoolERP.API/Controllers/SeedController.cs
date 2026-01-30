using System;
using System.Linq;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Mvc;
using SchoolERP.Core.Entities;
using SchoolERP.Infrastructure.Data;
using Microsoft.EntityFrameworkCore;
using System.Collections.Generic;

namespace SchoolERP.API.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    public class SeedController : ControllerBase
    {
        private readonly SchoolDbContext _context;
        private readonly Microsoft.AspNetCore.Identity.UserManager<ApplicationUser> _userManager;
        private readonly Microsoft.AspNetCore.Identity.RoleManager<ApplicationRole> _roleManager;

        public SeedController(SchoolDbContext context, 
            Microsoft.AspNetCore.Identity.UserManager<ApplicationUser> userManager, 
            Microsoft.AspNetCore.Identity.RoleManager<ApplicationRole> roleManager)
        {
            _context = context;
            _userManager = userManager;
            _roleManager = roleManager;
        }

        [HttpPost]
        public async Task<IActionResult> Seed()
        {
            // 1. Ensure School Exists
            var school = await _context.Schools.FirstOrDefaultAsync();
            if (school == null)
            {
                school = new School { 
                    SchoolName = "Future Wisdom High School", 
                    Address = "123 Education Lane", 
                    PrimaryContactEmail = "info@school.com",
                    SchoolCode = "FW001"
                };
                _context.Schools.Add(school);
                await _context.SaveChangesAsync();
            }
            else
            {
                if (!school.IsActive)
                {
                    school.IsActive = true;
                    await _context.SaveChangesAsync();
                }
            }

            // 2. Ensure Academic Year
            var year = await _context.AcademicYears.FirstOrDefaultAsync(y => y.IsActive);
            if (year == null)
            {
                year = new AcademicYear { 
                    YearName = "2025-2026", 
                    StartDate = new DateTime(2025, 4, 1), 
                    EndDate = new DateTime(2026, 3, 31), 
                    IsActive = true,
                    IsCurrent = true,
                    SchoolId = school.SchoolId 
                };
                _context.AcademicYears.Add(year);
                await _context.SaveChangesAsync();
            }

            // 3. Ensure Classes
            var class10 = await _context.ClassMasters.FirstOrDefaultAsync(c => c.ClassName == "Class 10");
            if (class10 == null)
            {
                class10 = new ClassMaster { 
                    ClassName = "Class 10", 
                    SchoolId = school.SchoolId,
                    Order = 10 
                };
                _context.ClassMasters.Add(class10);
                await _context.SaveChangesAsync();
            }

            // 4. Ensure Sections
            var sectionA = await _context.SectionMasters.FirstOrDefaultAsync(s => s.SectionName == "A" && s.ClassId == class10.Id);
            if (sectionA == null)
            {
                sectionA = new SectionMaster { SectionName = "A", ClassId = class10.Id };
                _context.SectionMasters.Add(sectionA);
                await _context.SaveChangesAsync();
            }

            // 4a. Ensure Common Masters (Religions)
            if (!await _context.MasterReligions.AnyAsync())
            {
                _context.MasterReligions.AddRange(
                    new MasterReligion { ReligionName = "Hindu" },
                    new MasterReligion { ReligionName = "Muslim" },
                    new MasterReligion { ReligionName = "Christian" },
                    new MasterReligion { ReligionName = "Sikh" },
                    new MasterReligion { ReligionName = "Jain" }
                );
                await _context.SaveChangesAsync();
            }

            // 4b. Ensure Caste Categories
            if (!await _context.CasteCategories.AnyAsync())
            {
                _context.CasteCategories.AddRange(
                    new CasteCategory { CategoryName = "General" },
                    new CasteCategory { CategoryName = "OBC" },
                    new CasteCategory { CategoryName = "SC" },
                    new CasteCategory { CategoryName = "ST" }
                );
                await _context.SaveChangesAsync();
            }

             // 4c. Ensure Castes (Sample)
            if (!await _context.MasterCastes.AnyAsync())
            {
                var general = await _context.CasteCategories.FirstOrDefaultAsync(c => c.CategoryName == "General");
                if (general != null)
                {
                    _context.MasterCastes.AddRange(
                        new MasterCaste { CasteName = "Brahmin", CategoryId = general.Id },
                        new MasterCaste { CasteName = "Rajput", CategoryId = general.Id }
                    );
                    await _context.SaveChangesAsync();
                }
            }

            // 5. Ensure Students
            if (!await _context.StudentMasters.AnyAsync())
            {
                var generalCat = await _context.CasteCategories.FirstOrDefaultAsync(c => c.CategoryName == "General");
                var hindu = await _context.MasterReligions.FirstOrDefaultAsync(r => r.ReligionName == "Hindu");
                var brahmin = await _context.MasterCastes.FirstOrDefaultAsync(c => c.CasteName == "Brahmin");

                var students = new List<StudentMaster>
                {
                    new StudentMaster
                    {
                         FirstName = "Rahul", LastName = "Sharma", AdmissionNo = "ADM001", 
                         ClassId = class10.Id, SectionId = sectionA.Id, RollNo = 1,
                         DateOfBirth = new DateTime(2010, 5, 15), Gender = "Male",
                         FatherName = "Vikram Sharma", MotherName = "Priya Sharma", Mobile = "9988776655",
                         AdmissionStatus = 2, // Admitted
                         AcademicYearId = year.Id, SchoolId = school.SchoolId,
                         EnrollmentDate = DateTime.Now.AddMonths(-6),
                         // Add Master Links
                         ReligionId = hindu?.Id,
                         CasteCategoryId = generalCat?.Id,
                         CasteId = brahmin?.Id
                    },
                    // ... other students (simplified for brevity, they can have nulls)
                    new StudentMaster
                    {
                         FirstName = "Anjali", LastName = "Verma", AdmissionNo = "ADM002", 
                         ClassId = class10.Id, SectionId = sectionA.Id, RollNo = 2,
                         DateOfBirth = new DateTime(2010, 8, 20), Gender = "Female",
                         FatherName = "Suresh Verma", MotherName = "Rita Verma", Mobile = "9988776644",
                         AdmissionStatus = 2, // Admitted
                         AcademicYearId = year.Id, SchoolId = school.SchoolId,
                         EnrollmentDate = DateTime.Now.AddMonths(-6)
                    },
                    new StudentMaster
                    {
                         FirstName = "Karthik", LastName = "Raju", AdmissionNo = "ADM003", 
                         ClassId = class10.Id, SectionId = sectionA.Id, RollNo = 3,
                         DateOfBirth = new DateTime(2010, 11, 10), Gender = "Male",
                         FatherName = "Raju Nair", MotherName = "Lakshmi Nair", Mobile = "9988776633",
                         AdmissionStatus = 2, // Admitted
                         AcademicYearId = year.Id, SchoolId = school.SchoolId,
                         EnrollmentDate = DateTime.Now.AddMonths(-6)
                    }
                };

                _context.StudentMasters.AddRange(students);
                await _context.SaveChangesAsync();

                // Create Logins for them (Phase 9 requirement)
                foreach(var s in students)
                {
                    // For now just basic entry if relying on UserAccessController to generate
                    // But we can leave them without login to test "Generate" button in Access Page
                }
            }

            // 6. Ensure Super Admin
            if (!await _roleManager.RoleExistsAsync("SuperAdmin"))
            {
                await _roleManager.CreateAsync(new ApplicationRole { Name = "SuperAdmin" });
            }
             if (!await _roleManager.RoleExistsAsync("SchoolAdmin"))
            {
                await _roleManager.CreateAsync(new ApplicationRole { Name = "SchoolAdmin" });
            }

            var adminUser = await _userManager.FindByNameAsync("admin");
            if (adminUser == null)
            {
                // school variable is already available from top of scope
                adminUser = new ApplicationUser
                {
                    UserName = "admin",
                    Email = "admin@school.com",
                    UserType = SchoolERP.Core.Enums.UserType.SuperAdmin,
                    SchoolId = school?.SchoolId ?? Guid.Empty,
                    IsActive = true
                };
                var result = await _userManager.CreateAsync(adminUser, "Admin@123");
                if (result.Succeeded)
                {
                    await _userManager.AddToRoleAsync(adminUser, "SuperAdmin");
                    await _userManager.AddToRoleAsync(adminUser, "SchoolAdmin");
                }
            }
            else
            {
                // If admin exists but has no SchoolId (migration scenario), fix it
                if (adminUser.SchoolId == null || adminUser.SchoolId == Guid.Empty)
                {
                    adminUser.SchoolId = school?.SchoolId ?? Guid.Empty;
                    adminUser.UserType = SchoolERP.Core.Enums.UserType.SuperAdmin; // Ensure type
                    await _userManager.UpdateAsync(adminUser);
                    
                    // Ensure Roles
                    if (!await _userManager.IsInRoleAsync(adminUser, "SuperAdmin")) 
                        await _userManager.AddToRoleAsync(adminUser, "SuperAdmin");
                    if (!await _userManager.IsInRoleAsync(adminUser, "SchoolAdmin")) 
                        await _userManager.AddToRoleAsync(adminUser, "SchoolAdmin");
                }
            }

            return Ok(new { message = "Database Seeded Successfully. Admin: admin / Admin@123" });
        }
    }
}
