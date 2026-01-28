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
    public class SubjectTeacherMappingController : ControllerBase
    {
        private readonly SchoolDbContext _context;

        public SubjectTeacherMappingController(SchoolDbContext context)
        {
            _context = context;
        }

        [HttpGet]
        public async Task<IActionResult> GetSubjectTeachers([FromQuery] int academicYearId, [FromQuery] int? classId, [FromQuery] int? sectionId)
        {
            var query = _context.SubjectTeacherMappings
                .Include(x => x.Subject)
                .Include(x => x.Staff)
                .Include(x => x.Class)
                .Include(x => x.Section)
                .Where(x => x.AcademicYearId == academicYearId);

            if (classId.HasValue) query = query.Where(x => x.ClassId == classId);
            if (sectionId.HasValue) query = query.Where(x => x.SectionId == sectionId);

            var list = await query.Select(x => new
            {
                x.Id,
                x.AcademicYearId,
                x.ClassId,
                x.Class.ClassName,
                x.SectionId,
                x.Section.SectionName,
                x.SubjectId,
                x.Subject.SubjectName,
                x.StaffId,
                x.Staff.StaffName
            }).ToListAsync();

            return Ok(list);
        }

        [HttpPost]
        public async Task<IActionResult> AssignSubjectTeacher([FromBody] SubjectTeacherMapping model)
        {
             // Check duplicates? (A subject in a section can have multiple teachers? Usually one, maybe two. Letting it be unique constraint in logic)
             // Let's assume one teacher per subject per section for now.
             var existing = await _context.SubjectTeacherMappings
                .FirstOrDefaultAsync(x => x.AcademicYearId == model.AcademicYearId 
                                       && x.ClassId == model.ClassId 
                                       && x.SectionId == model.SectionId 
                                       && x.SubjectId == model.SubjectId);

            if (existing != null)
            {
                existing.StaffId = model.StaffId;
            }
            else
            {
                _context.SubjectTeacherMappings.Add(model);
            }

            await _context.SaveChangesAsync();
            return Ok(model);
        }

        [HttpDelete("{id}")]
        public async Task<IActionResult> RemoveSubjectTeacher(int id)
        {
            var item = await _context.SubjectTeacherMappings.FindAsync(id);
            if (item == null) return NotFound();
            _context.SubjectTeacherMappings.Remove(item);
            await _context.SaveChangesAsync();
            return Ok();
        }
    }
}
