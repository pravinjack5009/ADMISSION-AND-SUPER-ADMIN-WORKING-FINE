using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using SchoolERP.Core.Entities;
using SchoolERP.Infrastructure.Data;
using System;
using System.Linq;
using System.Security.Claims;
using System.Threading.Tasks;

namespace SchoolERP.API.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize(Roles = "SchoolAdmin")]
    public class SchoolAdminController : ControllerBase
    {
        private readonly SchoolDbContext _context;

        public SchoolAdminController(SchoolDbContext context)
        {
            _context = context;
        }

        private Guid GetSchoolId()
        {
            var schoolIdClaim = User.Claims.FirstOrDefault(c => c.Type == "SchoolId")?.Value;
            if (string.IsNullOrEmpty(schoolIdClaim) || !Guid.TryParse(schoolIdClaim, out var schoolId))
            {
                throw new UnauthorizedAccessException("School ID not found in token.");
            }
            return schoolId;
        }

        // GET: api/SchoolAdmin/stats
        [HttpGet("stats")]
        public async Task<IActionResult> GetDashboardStats()
        {
            try
            {
                var schoolId = GetSchoolId();

                var school = await _context.Schools.FirstOrDefaultAsync(s => s.SchoolId == schoolId);
                if (school == null) return NotFound("School not found");
                
                var schoolName = school.SchoolName;

                // Safe counts checking for non-null User
                var studentCount = await _context.StudentLogins
                    .Include(s => s.User)
                    .CountAsync(s => s.User != null && s.User.SchoolId == schoolId);
                
                var staffCount = await _context.EmployeeLogins
                    .Include(e => e.User)
                    .CountAsync(e => e.User != null && e.User.SchoolId == schoolId);
                
                // Mocking some other stats for now until Modules are fully built
                var totalClasses = await _context.ClassMasters.CountAsync(c => c.SchoolId == schoolId);
                var pendingAdmissions = await _context.StudentAdmissions.CountAsync(a => a.SchoolId == schoolId && a.Status == Core.Enums.AdmissionStatus.Submitted);

                return Ok(new
                {
                    SchoolName = schoolName,
                    StudentCount = studentCount,
                    StaffCount = staffCount,
                    TotalClasses = totalClasses,
                    PendingAdmissions = pendingAdmissions
                });
            }
            catch (UnauthorizedAccessException ex)
            {
                return Unauthorized(new { Error = ex.Message });
            }
            catch (Exception ex)
            {
                // Return detailed error for debugging
                return StatusCode(500, new { Error = ex.Message, StackTrace = ex.StackTrace, Inner = ex.InnerException?.Message });
            }
        }
    }
}
