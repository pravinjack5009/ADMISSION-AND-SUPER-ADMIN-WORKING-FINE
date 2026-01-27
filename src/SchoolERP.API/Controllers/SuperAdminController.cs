using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using SchoolERP.Core.DTOs;
using SchoolERP.Core.Entities;
using SchoolERP.Core.Enums;
using SchoolERP.Infrastructure.Data;
using System;
using System.Linq;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Identity;

namespace SchoolERP.API.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize(Roles = "SuperAdmin")]
    public class SuperAdminController : ControllerBase
    {
        private readonly SchoolDbContext _context;
        private readonly UserManager<ApplicationUser> _userManager;
        private readonly RoleManager<ApplicationRole> _roleManager;

        public SuperAdminController(SchoolDbContext context, UserManager<ApplicationUser> userManager, RoleManager<ApplicationRole> roleManager)
        {
            _context = context;
            _userManager = userManager;
            _roleManager = roleManager;
        }

        // GET: api/SuperAdmin/stats
        [HttpGet("stats")]
        public async Task<IActionResult> GetDashboardStats()
        {
            var totalSchools = await _context.Schools.CountAsync();
            var activeSchools = await _context.Schools.CountAsync(s => s.IsActive);
            var totalUsers = await _context.Users.CountAsync();
            var totalRevenue = totalSchools * 500; // Mock Revenue Logic ($500/school)

            var recentSchools = await _context.Schools
                .OrderByDescending(s => s.CreatedAt)
                .Take(5)
                .Select(s => new { s.SchoolId, s.SchoolName, s.SchoolCode, s.CreatedAt, s.IsActive })
                .ToListAsync();

            return Ok(new
            {
                TotalSchools = totalSchools,
                ActiveSchools = activeSchools,
                TotalUsers = totalUsers,
                Revenue = totalRevenue,
                RecentSchools = recentSchools
            });
        }

        // POST: api/SuperAdmin/schools
        [HttpPost("schools")]
        public async Task<IActionResult> CreateSchool([FromBody] CreateSchoolRequest request)
        {
            if (!ModelState.IsValid) return BadRequest(ModelState);

            using var transaction = _context.Database.BeginTransaction();
            try
            {
                // 1. Create School
                var school = new School
                {
                    SchoolName = request.SchoolName,
                    SchoolCode = request.SchoolCode,
                    Address = request.Address,
                    PrimaryContactEmail = request.PrimaryContactEmail,
                    IsActive = true
                };
                _context.Schools.Add(school);
                await _context.SaveChangesAsync();

                // 2. Create Default Module (Academics)
                var module = new SchoolModule
                {
                    SchoolId = school.SchoolId,
                    ModuleName = "Academics",
                    IsEnabled = true
                };
                _context.SchoolModules.Add(module);

                // 3. Create Admin User
                var adminUser = new ApplicationUser
                {
                    UserName = request.AdminUsername,
                    Email = request.PrimaryContactEmail,
                    UserType = UserType.SchoolAdmin, // Enum 2 = SchoolAdmin
                    SchoolId = school.SchoolId,
                    IsActive = true
                };

                var result = await _userManager.CreateAsync(adminUser, request.AdminPassword);
                if (!result.Succeeded)
                {
                     throw new System.Exception(string.Join(", ", result.Errors.Select(e => e.Description)));
                }

                // 4. Assign Role
                // Ensure Role Exists
                if (!await _roleManager.RoleExistsAsync("SchoolAdmin"))
                {
                    await _roleManager.CreateAsync(new ApplicationRole { Name = "SchoolAdmin" });
                }

                await _userManager.AddToRoleAsync(adminUser, "SchoolAdmin");

                await _context.SaveChangesAsync();
                await transaction.CommitAsync();

                await LogAction("Create School", $"Created school {school.SchoolName} ({school.SchoolCode})", User.Identity.Name);

                return Ok(new { Message = "School Created Successfully", SchoolId = school.SchoolId });
            }
            catch (System.Exception ex)
            {
                await transaction.RollbackAsync();
                return StatusCode(500, new { Error = ex.Message });
            }
        }

        // PATCH: api/SuperAdmin/schools/{id}/status
        [HttpPatch("schools/{id}/status")]
        public async Task<IActionResult> UpdateSchoolStatus(Guid id, [FromBody] SchoolStatusUpdateDto request)
        {
            var school = await _context.Schools.FindAsync(id);
            if (school == null) return NotFound(new { Message = "School not found" });

            school.IsActive = request.IsActive;
            await _context.SaveChangesAsync();

            await LogAction("Update Status", $"Changed status of {school.SchoolName} to {(request.IsActive ? "Active" : "Suspended")}", User.Identity.Name);

            return Ok(new { Message = $"School status updated to {(request.IsActive ? "Active" : "Suspended")}", IsActive = school.IsActive });
        }

        // GET: api/SuperAdmin/schools
        [HttpGet("schools")]
        public async Task<IActionResult> GetSchools()
        {
            var schools = await _context.Schools
                .Select(s => new
                {
                    s.SchoolId,
                    s.SchoolName,
                    s.SchoolCode,
                    s.PrimaryContactEmail,
                    s.IsActive,
                    s.CreatedAt,
                    ModuleCount = s.Modules.Count
                })
                .OrderByDescending(s => s.CreatedAt)
                .ToListAsync();

            return Ok(schools);
        }

        // GET: api/SuperAdmin/schools/{schoolId}/modules
        [HttpGet("schools/{schoolId}/modules")]
        public async Task<IActionResult> GetSchoolModules(Guid schoolId)
        {
            var modules = await _context.SchoolModules
                .Where(m => m.SchoolId == schoolId)
                .Select(m => new { m.ModuleName, m.IsEnabled })
                .ToListAsync();

            return Ok(modules);
        }

        // POST: api/SuperAdmin/schools/{schoolId}/modules
        [HttpPost("schools/{schoolId}/modules")]
        public async Task<IActionResult> ToggleModule(Guid schoolId, [FromBody] ToggleModuleRequest request)
        {
            var school = await _context.Schools.FindAsync(schoolId);
            if (school == null) return NotFound("School not found");

            var module = await _context.SchoolModules
                .FirstOrDefaultAsync(m => m.SchoolId == schoolId && m.ModuleName == request.ModuleName);

            if (module == null)
            {
                // Create if not exists
                module = new SchoolModule
                {
                    SchoolId = schoolId,
                    ModuleName = request.ModuleName,
                    IsEnabled = request.IsEnabled
                };
                _context.SchoolModules.Add(module);
            }
            else
            {
                module.IsEnabled = request.IsEnabled;
            }

            await _context.SaveChangesAsync();
            
            await LogAction("Manage Modules", $"{(request.IsEnabled ? "Enabled" : "Disabled")} module '{request.ModuleName}' for {school.SchoolName}", User.Identity.Name);

            return Ok(new { Message = "Module updated successfully" });
        }

        // PUT: api/SuperAdmin/schools/{id}
        [HttpPut("schools/{id}")]
        public async Task<IActionResult> UpdateSchool(Guid id, [FromBody] UpdateSchoolRequest request)
        {
            var school = await _context.Schools.FindAsync(id);
            if (school == null) return NotFound("School not found");

            var oldName = school.SchoolName;
            
            school.SchoolName = request.SchoolName;
            school.Address = request.Address;
            school.PrimaryContactEmail = request.PrimaryContactEmail;

            await _context.SaveChangesAsync();

            await LogAction("Edit School", $"Updated details for school {oldName} -> {school.SchoolName}", User.Identity.Name);

            return Ok(new { Message = "School updated successfully" });
        }

        // POST: api/SuperAdmin/schools/{id}/reset-password
        [HttpPost("schools/{id}/reset-password")]
        public async Task<IActionResult> ResetAdminPassword(Guid id, [FromBody] ResetSchoolAdminPasswordRequest request)
        {
            var school = await _context.Schools.FindAsync(id);
            if (school == null) return NotFound("School not found");

            // Find the School Admin user
            // Assumption: The user created with the school is the primary admin. 
            // We can find them by SchoolId and Role (or UserType).
            var adminUser = await _userManager.Users
                .FirstOrDefaultAsync(u => u.SchoolId == id && u.UserType == UserType.SchoolAdmin);

            if (adminUser == null) return NotFound("School Admin user not found for this school.");

            var token = await _userManager.GeneratePasswordResetTokenAsync(adminUser);
            var result = await _userManager.ResetPasswordAsync(adminUser, token, request.NewPassword);

            if (!result.Succeeded)
            {
                return BadRequest(string.Join(", ", result.Errors.Select(e => e.Description)));
            }

            await LogAction("Reset Password", $"Reset password for admin of {school.SchoolName} ({adminUser.UserName})", User.Identity.Name);

            return Ok(new { Message = "Admin password reset successfully." });
        }

        // GET: api/SuperAdmin/audit-logs
        [HttpGet("audit-logs")]
        public async Task<IActionResult> GetAuditLogs()
        {
            var logs = await _context.AuditLogs
                .OrderByDescending(l => l.Timestamp)
                .Take(50)
                .ToListAsync();

            return Ok(logs);
        }

        private async Task LogAction(string action, string details, string username = "System")
        {
            var log = new AuditLog
            {
                Action = action,
                Details = details,
                UserName = username,
                Timestamp = DateTime.UtcNow
            };
            _context.AuditLogs.Add(log);
            await _context.SaveChangesAsync();
        }
    }
}
