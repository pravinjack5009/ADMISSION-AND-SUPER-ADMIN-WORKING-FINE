using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using SchoolERP.Core.Entities;
using SchoolERP.Infrastructure.Data;

namespace SchoolERP.API.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize]
    public class StudentController : ControllerBase
    {
        private readonly SchoolDbContext _context;

        public StudentController(SchoolDbContext context)
        {
            _context = context;
        }

        private Guid GetSchoolId()
        {
            var claim = User.FindFirst("SchoolId")?.Value;
            if (string.IsNullOrEmpty(claim) || !Guid.TryParse(claim, out var schoolId))
                throw new UnauthorizedAccessException("SchoolId not found in token");
            return schoolId;
        }

        [HttpGet]
        [HttpGet("search")] // Support both /api/Student and /api/Student/search
        public async Task<IActionResult> SearchStudents([FromQuery] string query, [FromQuery] int? academicYearId, [FromQuery] int? classId, [FromQuery] int? sectionId)
        {
            var schoolId = GetSchoolId();
            var dbQuery = _context.StudentMasters.AsQueryable().Where(s => s.SchoolId == schoolId);

            // Filter by Academic Year
            if (academicYearId.HasValue)
                dbQuery = dbQuery.Where(s => s.AcademicYearId == academicYearId);

            // Filter by Class
            if (classId.HasValue)
                dbQuery = dbQuery.Where(s => s.ClassId == classId);

            // Filter by Section
            if (sectionId.HasValue)
                dbQuery = dbQuery.Where(s => s.SectionId == sectionId);

            // Text Search
            if (!string.IsNullOrWhiteSpace(query))
            {
                query = query.ToLower();
                dbQuery = dbQuery.Where(s => 
                            s.FirstName.ToLower().Contains(query) || 
                            s.LastName.ToLower().Contains(query) || 
                            s.AdmissionNo.ToLower().Contains(query) ||
                            s.Mobile.Contains(query));
            }

            // If no filters and no query, return empty or limit 20 recent active?
            if (!academicYearId.HasValue && !classId.HasValue && string.IsNullOrWhiteSpace(query))
            {
                 // Return active students only if nothing specified
                 dbQuery = dbQuery.Where(s => s.IsActive).Take(20);
            }
            else
            {
                dbQuery = dbQuery.Where(s => s.IsActive);
            }

            var students = await dbQuery
                .Select(s => new {
                    s.StudentId,
                    s.AdmissionNo,
                    s.FirstName,
                    s.LastName,
                    s.ClassId,
                    s.Class.ClassName,
                    s.SectionId,
                    s.Section.SectionName,
                    s.RollNo, // Important for Allotment
                    s.FatherName,
                    s.Mobile,
                    s.Gender, // Needed for Roll No Wizard
                    s.StudentPhotoUrl
                })
                .Take(100) // Increase limit for section lists
                .ToListAsync();

            return Ok(students);
        }

        [HttpGet("{id}")]
        public async Task<IActionResult> GetStudentProfile(Guid id) // StudentId is Guid
        {
            var schoolId = GetSchoolId();
            var student = await _context.StudentMasters
                .Include(s => s.AcademicYearObj)
                .Include(s => s.Class)
                .Include(s => s.Section)
                .FirstOrDefaultAsync(s => s.StudentId == id && s.SchoolId == schoolId);

            if (student == null)
                return NotFound();

            return Ok(student);
        }
    }
}
