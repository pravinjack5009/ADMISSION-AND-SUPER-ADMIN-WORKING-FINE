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
    [ApiController]
    [Route("api/[controller]")]
    [Authorize(Roles = "SuperAdmin,SchoolAdmin")]
    public class AcademicController : ControllerBase
    {
        private readonly SchoolDbContext _context;

        public AcademicController(SchoolDbContext context)
        {
            _context = context;
        }

        private Guid GetSchoolId()
        {
            var schoolIdClaim = User.Claims.FirstOrDefault(c => c.Type == "SchoolId")?.Value;
            return Guid.TryParse(schoolIdClaim, out var schoolId) ? schoolId : Guid.Empty;
        }

        // --- Academic Years ---

        [HttpGet("years")]
        public async Task<IActionResult> GetAcademicYears([FromQuery] bool activeOnly = true)
        {
            var schoolId = GetSchoolId();
            var query = _context.AcademicYears.Where(y => y.SchoolId == schoolId);

            if (activeOnly)
                query = query.Where(y => y.IsActive);

            var years = await query.OrderByDescending(y => y.StartDate).ToListAsync();
            return Ok(years);
        }

        [HttpPost("year")]
        public async Task<IActionResult> CreateAcademicYear([FromBody] AcademicYear year)
        {
            var schoolId = GetSchoolId();
            year.SchoolId = schoolId;

            // Logic: If this logic is set to Current, unset others
            if (year.IsCurrent)
            {
                var currentYears = await _context.AcademicYears
                    .Where(y => y.SchoolId == schoolId && y.IsCurrent)
                    .ToListAsync();
                
                foreach (var y in currentYears)
                {
                    y.IsCurrent = false;
                }
            }

            _context.AcademicYears.Add(year);
            await _context.SaveChangesAsync();
            return Ok(year);
        }

        [HttpPost("year/{id}/set-current")]
        public async Task<IActionResult> SetCurrentYear(Guid id)
        {
            var schoolId = GetSchoolId();
            
            var year = await _context.AcademicYears.FirstOrDefaultAsync(y => y.AcademicYearId == id && y.SchoolId == schoolId);
            if (year == null) return NotFound("Year not found");

            // Unset previous
            var others = await _context.AcademicYears.Where(y => y.SchoolId == schoolId && y.IsCurrent).ToListAsync();
            foreach (var o in others) o.IsCurrent = false;

            year.IsCurrent = true;
            await _context.SaveChangesAsync();
            return Ok(new { Message = "Current Academic Year Updated", Year = year });
        }

        // --- Class Masters ---

        [HttpGet("classes")]
        public async Task<IActionResult> GetClasses([FromQuery] bool activeOnly = true)
        {
            var schoolId = GetSchoolId();
            var query = _context.ClassMasters.Where(c => c.SchoolId == schoolId);

            if (activeOnly)
                query = query.Where(c => c.IsActive);

            var classes = await query.OrderBy(c => c.DisplayOrder).ToListAsync();
            return Ok(classes);
        }

        [HttpPost("class")]
        public async Task<IActionResult> CreateClass([FromBody] ClassMaster classMaster)
        {
            classMaster.SchoolId = GetSchoolId();
            _context.ClassMasters.Add(classMaster);
            await _context.SaveChangesAsync();
            return Ok(classMaster);
        }

        // --- Section Masters ---

        [HttpGet("sections/{classId}")]
        public async Task<IActionResult> GetSections(Guid classId, [FromQuery] bool activeOnly = true)
        {
            var query = _context.SectionMasters.Where(s => s.ClassId == classId);

            if (activeOnly)
                query = query.Where(s => s.IsActive);

            var sections = await query.OrderBy(s => s.SectionName).ToListAsync();
            return Ok(sections);
        }

        [HttpPost("section")]
        public async Task<IActionResult> CreateSection([FromBody] SectionMaster section)
        {
            // Verify Class belongs to School
            var schoolId = GetSchoolId();
            var classExists = await _context.ClassMasters.AnyAsync(c => c.ClassId == section.ClassId && c.SchoolId == schoolId);
            
            if (!classExists) return BadRequest("Invalid Class ID");

            _context.SectionMasters.Add(section);
            await _context.SaveChangesAsync();
            return Ok(section);
        }
    }
}
