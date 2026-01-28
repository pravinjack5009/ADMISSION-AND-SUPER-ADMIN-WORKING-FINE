using System;
using System.Linq;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using SchoolERP.Core.Entities;
using SchoolERP.Infrastructure.Data;

namespace SchoolERP.API.Controllers
{
    [Route("api/user-access")]
    [ApiController]
    [Authorize(Roles = "Admin,SchoolAdmin")]
    public class UserAccessController : ControllerBase
    {
        private readonly SchoolDbContext _context;
        private readonly UserManager<ApplicationUser> _userManager;
        private readonly RoleManager<ApplicationRole> _roleManager;

        public UserAccessController(SchoolDbContext context, UserManager<ApplicationUser> userManager, RoleManager<ApplicationRole> roleManager)
        {
            _context = context;
            _userManager = userManager;
            _roleManager = roleManager;
        }

        // 1. Generate Credentials for a Student
        [HttpPost("generate-student-credentials/{studentId}")]
        public async Task<IActionResult> GenerateStudentCredentials(Guid studentId)
        {
            var student = await _context.StudentMasters.FindAsync(studentId);
            if (student == null) return NotFound("Student not found");

            // Check if login already exists
            var existingLogin = await _context.StudentLogins.Include(x => x.User).FirstOrDefaultAsync(x => x.StudentId == studentId);
            if (existingLogin != null)
            {
                return BadRequest($"Credentials already exist for User: {existingLogin.User.UserName}. Use Reset Password instead.");
            }

            // Generate Username: "S" + AdmissionNo (or some logic)
            // Fallback if AdmissionNo is missing? Use Firstname + Lastname + Random?
            // Let's assume AdmissionNo is strictly used. If empty, maybe generate one temporarily?
            // For now, let's use a pattern: S + <Last 4 of GUID> if AdmissionNo empty, else S + AdmissionNo
            string username = string.IsNullOrEmpty(student.AdmissionNo) 
                ? $"S{studentId.ToString().Substring(0, 8)}" 
                : $"S{student.AdmissionNo}";
            
            // Sanitize username
            username = username.Replace(" ", "").Trim();

            // Password: DOB in ddMMyyyy
            string password = student.DateOfBirth.ToString("ddMMyyyy"); 
            // Ensure complexity if Identity requires it (usually Upper, Lower, Digit, NonAlphanumeric)
            // Identity Default: A-Z, a-z, 0-9, symbol.
            // "15082010" might fail complexity.
            // Let's append a suffix like "@School123" or ensure policy is weak.
            // Or better: "Pass@" + DOB. -> "Pass@15082010"
            string passwordToSet = $"Pass@{password}"; 

            // Create User
            var user = new ApplicationUser
            {
                UserName = username,
                Email = student.Email ?? $"{username}@school.com", // Dummy email if missing
                UserType = Core.Enums.UserType.Student,
                SchoolId = student.SchoolId,
                IsActive = true
            };

            var createResult = await _userManager.CreateAsync(user, passwordToSet);
            if (!createResult.Succeeded)
            {
                return BadRequest(string.Join(", ", createResult.Errors.Select(e => e.Description)));
            }

            // Assign Role
            if (!await _roleManager.RoleExistsAsync("Student"))
            {
                await _roleManager.CreateAsync(new ApplicationRole { Name = "Student" });
            }
            await _userManager.AddToRoleAsync(user, "Student");

            // Create Link
            var studentLogin = new StudentLogin
            {
                StudentId = student.StudentId,
                UserId = user.Id,
                IsActive = true,
                SchoolId = student.SchoolId
            };
            _context.StudentLogins.Add(studentLogin);
            await _context.SaveChangesAsync();

            return Ok(new { Username = username, Password = passwordToSet });
        }

        // 2. Get Student Credentials List
        [HttpGet("student-credentials")]
        public async Task<IActionResult> GetStudentCredentials([FromQuery] int? classId, [FromQuery] int? sectionId)
        {
            var query = _context.StudentMasters.AsQueryable();
            if (classId.HasValue) query = query.Where(s => s.ClassId == classId);
            if (sectionId.HasValue) query = query.Where(s => s.SectionId == sectionId);

            var students = await query.ToListAsync();
            var studentIds = students.Select(s => s.StudentId).ToList();

            var logins = await _context.StudentLogins
                .Include(l => l.User)
                .Where(l => studentIds.Contains(l.StudentId))
                .ToListAsync();

            var result = students.Select(s => {
                var login = logins.FirstOrDefault(l => l.StudentId == s.StudentId);
                return new {
                    s.StudentId,
                    s.AdmissionNo,
                    Name = $"{s.FirstName} {s.LastName}",
                    s.RollNo,
                    HasLogin = login != null,
                    Username = login?.User?.UserName
                };
            });

            return Ok(result);
        }

        // 3. Reset Password
        [HttpPost("reset-password/{studentId}")]
        public async Task<IActionResult> ResetPassword(Guid studentId)
        {
            var login = await _context.StudentLogins.Include(l => l.User).FirstOrDefaultAsync(l => l.StudentId == studentId);
            if (login == null) return NotFound("Login not found");

            var student = await _context.StudentMasters.FindAsync(studentId);
            string passwordToSet = $"Pass@{student.DateOfBirth:ddMMyyyy}"; // Default reset

            var token = await _userManager.GeneratePasswordResetTokenAsync(login.User);
            var result = await _userManager.ResetPasswordAsync(login.User, token, passwordToSet);

            if (!result.Succeeded) return BadRequest("Failed to reset password");

            return Ok(new { Password = passwordToSet });
        }
    }
}
