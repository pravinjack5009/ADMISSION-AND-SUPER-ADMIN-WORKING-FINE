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
    public class AcademicController : ControllerBase
    {
        private readonly SchoolDbContext _context;

        public AcademicController(SchoolDbContext context)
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

        // =======================
        // ACADEMIC YEARS
        // =======================

        [HttpGet("years")]
        public async Task<IActionResult> GetAcademicYears()
        {
             var schoolId = GetSchoolId();
             var years = await _context.AcademicYears
                 .Where(y => y.SchoolId == schoolId)
                 .OrderByDescending(y => y.StartDate)
                 .ToListAsync();
             return Ok(years);
        }

        [HttpPost("years")]
        public async Task<IActionResult> CreateAcademicYear([FromBody] AcademicYear model)
        {
            model.SchoolId = GetSchoolId();
            _context.AcademicYears.Add(model);
            await _context.SaveChangesAsync();
            return Ok(model);
        }

        [HttpPut("years/{id}")]
        public async Task<IActionResult> UpdateAcademicYear(int id, [FromBody] AcademicYear model)
        {
            var schoolId = GetSchoolId();
            var year = await _context.AcademicYears.FirstOrDefaultAsync(y => y.Id == id && y.SchoolId == schoolId);
            if (year == null) return NotFound();

            year.YearName = model.YearName;
            year.StartDate = model.StartDate;
            year.EndDate = model.EndDate;
            year.IsCurrent = model.IsCurrent;
            year.IsActive = model.IsActive;

            await _context.SaveChangesAsync();
            return Ok(year);
        }
        
        [HttpDelete("years/{id}")]
        public async Task<IActionResult> DeleteAcademicYear(int id)
        {
             var schoolId = GetSchoolId();
             var year = await _context.AcademicYears.FirstOrDefaultAsync(y => y.Id == id && y.SchoolId == schoolId);
            if (year == null) return NotFound();
            
            // Soft delete
            year.IsActive = false;
             await _context.SaveChangesAsync();
            return Ok();
        }

        // =======================
        // CLASSES
        // =======================

        [HttpGet("classes")]
        public async Task<IActionResult> GetClasses()
        {
            var schoolId = GetSchoolId();
            var classes = await _context.ClassMasters
                .Where(c => c.SchoolId == schoolId && c.IsActive)
                .OrderBy(c => c.Order)
                .Select(c => new 
                {
                    c.Id,
                    c.ClassName,
                    c.Order,
                    c.IsActive,
                    Sections = c.Sections.Where(s => s.IsActive).Select(s => new {
                        s.Id,
                        s.SectionName,
                        s.IsActive,
                        s.ClassId
                    }).ToList()
                })
                .ToListAsync();
            return Ok(classes);
        }

        [HttpPost("classes")]
        public async Task<IActionResult> CreateClass([FromBody] ClassMaster model)
        {
            model.SchoolId = GetSchoolId();
            
            _context.ClassMasters.Add(model);
            await _context.SaveChangesAsync();
            
            return Ok(new { 
                model.Id, 
                model.ClassName, 
                model.Order, 
                model.IsActive, 
                model.SchoolId 
            });
        }

        [HttpPut("classes/{id}")]
        public async Task<IActionResult> UpdateClass(int id, [FromBody] ClassMaster model)
        {
            var schoolId = GetSchoolId();
            var cls = await _context.ClassMasters.FirstOrDefaultAsync(c => c.Id == id && c.SchoolId == schoolId);
            if (cls == null) return NotFound();

             cls.ClassName = model.ClassName;
             cls.Order = model.Order;
             cls.IsActive = model.IsActive;
             
             await _context.SaveChangesAsync();
             return Ok(cls);
        }
        
        [HttpDelete("classes/{id}")]
        public async Task<IActionResult> DeleteClass(int id)
        {
             var schoolId = GetSchoolId();
             var cls = await _context.ClassMasters.FirstOrDefaultAsync(c => c.Id == id && c.SchoolId == schoolId);
            if (cls == null) return NotFound();
            
            cls.IsActive = false;
             await _context.SaveChangesAsync();
            return Ok();
        }

        // =======================
        // SECTIONS
        // =======================

        [HttpPost("classes/{classId}/sections")]
        public async Task<IActionResult> AddSection(int classId, [FromBody] SectionMaster model)
        {
            // Verify class belongs to school
            var schoolId = GetSchoolId();
            var cls = await _context.ClassMasters.FirstOrDefaultAsync(c => c.Id == classId && c.SchoolId == schoolId);
            if (cls == null) return NotFound("Class not found");

            model.ClassId = classId;
            _context.SectionMasters.Add(model);
            await _context.SaveChangesAsync();
            
            return Ok(new {
                model.Id,
                model.SectionName,
                model.ClassId,
                model.IsActive
            });
        }
        
        [HttpDelete("sections/{id}")]
        public async Task<IActionResult> DeleteSection(int id)
        {
             // Verify section belongs to class belonging to school
             var schoolId = GetSchoolId();
             var section = await _context.SectionMasters
                .Include(s => s.Class)
                .FirstOrDefaultAsync(s => s.Id == id && s.Class.SchoolId == schoolId);

            if (section == null) return NotFound();
            
            section.IsActive = false;
             await _context.SaveChangesAsync();
            return Ok();
        }
    }
}
