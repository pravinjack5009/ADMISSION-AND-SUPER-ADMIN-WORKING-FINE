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
    public class DependentMastersController : ControllerBase
    {
        private readonly SchoolDbContext _context;

        public DependentMastersController(SchoolDbContext context)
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

        // ==========================================
        // 1. Class-Category Mapping
        // ==========================================

        [HttpGet("class-category-mapping")]
        public async Task<IActionResult> GetClassCategoryMappings([FromQuery] int? academicYearId)
        {
            var schoolId = GetSchoolId();
            var query = _context.ClassCategoryMappings
                .Include(x => x.Category)
                .Include(x => x.Class)
                .Include(x => x.Section)
                .Where(x => x.SchoolId == schoolId) // Filter by school
                .AsQueryable();

            if (academicYearId.HasValue)
            {
                query = query.Where(x => x.AcademicYearId == academicYearId);
            }

            var result = await query.Select(x => new 
            {
                x.Id,
                x.AcademicYearId,
                x.CategoryId,
                Category = x.Category == null ? null : new { x.Category.CategoryName },
                x.ClassId,
                Class = x.Class == null ? null : new { x.Class.ClassName },
                x.SectionId,
                Section = x.Section == null ? null : new { x.Section.SectionName }
            }).ToListAsync();

            return Ok(result);
        }

        [HttpPost("class-category-mapping")]
        public async Task<IActionResult> AddClassCategoryMapping([FromBody] ClassCategoryMapping model)
        {
            model.SchoolId = GetSchoolId();
            
            // Simple validation: check if mapping already exists within the same school
            var exists = await _context.ClassCategoryMappings
                .AnyAsync(x => x.SchoolId == model.SchoolId
                            && x.AcademicYearId == model.AcademicYearId 
                            && x.CategoryId == model.CategoryId 
                            && x.ClassId == model.ClassId 
                            && x.SectionId == model.SectionId);
            
            if (exists) return BadRequest("Mapping already exists.");

            try 
            {
                _context.ClassCategoryMappings.Add(model);
                await _context.SaveChangesAsync();
                return Ok(model);
            }
            catch (Exception ex)
            {
                return BadRequest($"Error: {ex.Message} Inner: {ex.InnerException?.Message}");
            }
        }

        [HttpDelete("class-category-mapping/{id}")]
        public async Task<IActionResult> DeleteClassCategoryMapping(int id)
        {
            var schoolId = GetSchoolId();
            var item = await _context.ClassCategoryMappings.FirstOrDefaultAsync(x => x.Id == id && x.SchoolId == schoolId);
            if (item == null) return NotFound();
            _context.ClassCategoryMappings.Remove(item);
            await _context.SaveChangesAsync();
            return Ok();
        }

        // ==========================================
        // 2. Religion-Caste Mapping
        // ==========================================

        [HttpGet("religion-caste-mapping")]
        public async Task<IActionResult> GetReligionCasteMappings()
        {
            var schoolId = GetSchoolId();
            var list = await _context.ReligionCasteCategoryMappings
                .Where(x => x.SchoolId == schoolId)
                .Select(x => new 
                {
                     x.Id,
                     x.ReligionId,
                     Religion = x.Religion == null ? null : new { x.Religion.ReligionName },
                     x.CasteCategoryId,
                     CasteCategory = x.CasteCategory == null ? null : new { x.CasteCategory.CategoryName }
                })
                .ToListAsync();
            return Ok(list);
        }

        [HttpPost("religion-caste-mapping")]
        public async Task<IActionResult> AddReligionCasteMapping([FromBody] ReligionCasteCategoryMapping model)
        {
            model.SchoolId = GetSchoolId();
            
            var exists = await _context.ReligionCasteCategoryMappings
                .AnyAsync(x => x.SchoolId == model.SchoolId && x.ReligionId == model.ReligionId && x.CasteCategoryId == model.CasteCategoryId);

            if (exists) return BadRequest("Mapping already exists.");

            try
            {
                _context.ReligionCasteCategoryMappings.Add(model);
                await _context.SaveChangesAsync();
                return Ok(model);
            }
            catch (Exception ex)
            {
                return BadRequest($"Error: {ex.Message} Inner: {ex.InnerException?.Message}");
            }
        }

        [HttpDelete("religion-caste-mapping/{id}")]
        public async Task<IActionResult> DeleteReligionCasteMapping(int id)
        {
            var schoolId = GetSchoolId();
            var item = await _context.ReligionCasteCategoryMappings.FirstOrDefaultAsync(x => x.Id == id && x.SchoolId == schoolId);
            if (item == null) return NotFound();
            _context.ReligionCasteCategoryMappings.Remove(item);
            await _context.SaveChangesAsync();
            return Ok();
        }

        // ==========================================
        // 3. Class Working Days
        // ==========================================

        [HttpGet("class-working-days")]
        public async Task<IActionResult> GetClassWorkingDays([FromQuery] int? academicYearId, [FromQuery] int? classId, [FromQuery] int? sectionId)
        {
            var schoolId = GetSchoolId();
            var query = _context.ClassWorkingDays
                .Include(x => x.Class)
                .Include(x => x.Section)
                .Where(x => x.SchoolId == schoolId)
                .AsQueryable();

            if (academicYearId.HasValue) query = query.Where(x => x.AcademicYearId == academicYearId);
            if (classId.HasValue) query = query.Where(x => x.ClassId == classId);
            if (sectionId.HasValue) query = query.Where(x => x.SectionId == sectionId);

            var result = await query.Select(x => new 
            {
                x.Id,
                x.AcademicYearId,
                x.ClassId,
                Class = x.Class == null ? null : new { x.Class.ClassName },
                x.SectionId,
                Section = x.Section == null ? null : new { x.Section.SectionName },
                x.Month,
                x.Year,
                x.WorkingDays
            })
            .OrderBy(x => x.Month)
            .ToListAsync();

            return Ok(result);
        }

        [HttpPost("class-working-days")]
        public async Task<IActionResult> AddOrUpdateClassWorkingDays([FromBody] ClassWorkingDays model)
        {
            model.SchoolId = GetSchoolId();

            // Check if record exists for this Year+Class+Section+Month
            var existing = await _context.ClassWorkingDays
                .FirstOrDefaultAsync(x => x.SchoolId == model.SchoolId 
                                       && x.AcademicYearId == model.AcademicYearId
                                       && x.ClassId == model.ClassId
                                       && x.SectionId == model.SectionId
                                       && x.Month == model.Month
                                       && x.Year == model.Year);

            if (existing != null)
            {
                existing.WorkingDays = model.WorkingDays;
                // existing.UpdatedOn = DateTime.UtcNow; // BaseEntity handling
            }
            else
            {
                _context.ClassWorkingDays.Add(model);
            }

            await _context.SaveChangesAsync();
            return Ok(model);
        }

        [HttpPost("class-working-days/bulk")]
        public async Task<IActionResult> BulkAddOrUpdateClassWorkingDays([FromBody] List<ClassWorkingDays> models)
        {
            if (models == null || !models.Any()) return BadRequest("No data provided");

            var schoolId = GetSchoolId();

            foreach (var model in models)
            {
                model.SchoolId = schoolId;
                
                var existing = await _context.ClassWorkingDays
                    .FirstOrDefaultAsync(x => x.SchoolId == model.SchoolId
                                           && x.AcademicYearId == model.AcademicYearId
                                           && x.ClassId == model.ClassId
                                           && x.SectionId == model.SectionId
                                           && x.Month == model.Month
                                           && x.Year == model.Year);

                if (existing != null)
                {
                    existing.WorkingDays = model.WorkingDays;
                }
                else
                {
                    _context.ClassWorkingDays.Add(model);
                }
            }

            await _context.SaveChangesAsync();
            return Ok(models.Count);
        }
         [HttpDelete("class-working-days/{id}")]
        public async Task<IActionResult> DeleteClassWorkingDays(int id)
        {
            var schoolId = GetSchoolId();
            var item = await _context.ClassWorkingDays.FirstOrDefaultAsync(x => x.Id == id && x.SchoolId == schoolId);
            if (item == null) return NotFound();
            _context.ClassWorkingDays.Remove(item);
            await _context.SaveChangesAsync();
            return Ok();
        }
    }
}
