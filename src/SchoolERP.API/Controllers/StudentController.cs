using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using SchoolERP.Core.Entities;
using SchoolERP.Infrastructure.Data;
using System;
using System.Linq;
using System.Threading.Tasks;

namespace SchoolERP.API.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize(Roles = "SchoolAdmin,Admin")]
    public class StudentController : ControllerBase
    {
        private readonly SchoolDbContext _context;

        public StudentController(SchoolDbContext context)
        {
            _context = context;
        }

        private Guid GetSchoolId()
        {
            var schoolIdClaim = User.Claims.FirstOrDefault(c => c.Type == "SchoolId")?.Value;
            return Guid.TryParse(schoolIdClaim, out var schoolId) ? schoolId : Guid.Empty;
        }

        // GET: api/Student
        [HttpGet]
        public async Task<IActionResult> GetStudents([FromQuery] Guid? classId, [FromQuery] Guid? sectionId, [FromQuery] string search)
        {
            var schoolId = GetSchoolId();
            if (schoolId == Guid.Empty) return Unauthorized();

            var query = _context.StudentMasters.Where(s => s.SchoolId == schoolId && s.IsActive);

            if (classId.HasValue)
                query = query.Where(s => s.ClassId == classId);

            if (sectionId.HasValue)
                query = query.Where(s => s.SectionId == sectionId);

            if (!string.IsNullOrEmpty(search))
            {
                search = search.ToLower();
                query = query.Where(s => 
                    s.FirstName.ToLower().Contains(search) || 
                    s.LastName.ToLower().Contains(search) || 
                    s.AdmissionNo.ToLower().Contains(search));
            }

            var students = await query
                .OrderBy(s => s.Class.DisplayOrder)
                .ThenBy(s => s.Section.SectionName)
                .ThenBy(s => s.FirstName)
                .ToListAsync();

            return Ok(students);
        }

        // GET: api/Student/{id}
        [HttpGet("{id:guid}")]
        public async Task<IActionResult> GetStudent(Guid id)
        {
            var schoolId = GetSchoolId();
            var student = await _context.StudentMasters
                .Include(s => s.Class)
                .Include(s => s.Section)
                .Include(s => s.AcademicYearObj)
                .FirstOrDefaultAsync(s => s.StudentId == id && s.SchoolId == schoolId);

            if (student == null) return NotFound();

            return Ok(student);
        }

        // GET: api/Student/stats
        [HttpGet("stats")]
        public async Task<IActionResult> GetStats()
        {
            var schoolId = GetSchoolId();
            var total = await _context.StudentMasters.CountAsync(s => s.SchoolId == schoolId && s.IsActive);
            var boys = await _context.StudentMasters.CountAsync(s => s.SchoolId == schoolId && s.IsActive && s.Gender == "Male");
            var girls = await _context.StudentMasters.CountAsync(s => s.SchoolId == schoolId && s.IsActive && s.Gender == "Female");

            var classStats = await _context.StudentMasters
                .Where(s => s.SchoolId == schoolId && s.IsActive)
                .GroupBy(s => s.Class.ClassName)
                .Select(g => new { ClassName = g.Key, Count = g.Count() })
                .OrderBy(x => x.ClassName) // improved sort needed ideally (numeric), but alphabetic ok for now
                .ToListAsync();

            return Ok(new
            {
                TotalStudents = total,
                Boys = boys,
                Girls = girls,
                ClassWise = classStats
            });
        }
        // PATCH: api/Student/{id}/status
        [HttpPatch("{id}/status")]
        public async Task<IActionResult> ToggleStatus(Guid id)
        {
            var schoolId = GetSchoolId();
            var student = await _context.StudentMasters.FirstOrDefaultAsync(s => s.StudentId == id && s.SchoolId == schoolId);
            
            if (student == null) return NotFound();

            student.IsActive = !student.IsActive;
            await _context.SaveChangesAsync();

            return Ok(new { Message = "Student status updated", IsActive = student.IsActive });
        }
    }
}
