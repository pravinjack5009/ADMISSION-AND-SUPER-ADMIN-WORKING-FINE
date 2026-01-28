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
    public class ClassTeacherController : ControllerBase
    {
        private readonly SchoolDbContext _context;

        public ClassTeacherController(SchoolDbContext context)
        {
            _context = context;
        }

        [HttpGet]
        public async Task<IActionResult> GetClassTeachers([FromQuery] int academicYearId, [FromQuery] int? classId)
        {
            var query = _context.ClassTeacherMappings
                .Include(x => x.Class)
                .Include(x => x.Section)
                .Include(x => x.Staff)
                .Where(x => x.AcademicYearId == academicYearId);

            if (classId.HasValue)
                query = query.Where(x => x.ClassId == classId);

            var list = await query.Select(x => new
            {
                x.Id,
                x.AcademicYearId,
                x.ClassId,
                x.Class.ClassName,
                x.SectionId,
                x.Section.SectionName,
                x.StaffId,
                x.Staff.StaffName
            }).ToListAsync();

            return Ok(list);
        }

        [HttpPost]
        public async Task<IActionResult> AssignClassTeacher([FromBody] ClassTeacherMapping model)
        {
            var existing = await _context.ClassTeacherMappings
                .FirstOrDefaultAsync(x => x.AcademicYearId == model.AcademicYearId
                                       && x.ClassId == model.ClassId
                                       && x.SectionId == model.SectionId);

            if (existing != null)
            {
                existing.StaffId = model.StaffId;
            }
            else
            {
                _context.ClassTeacherMappings.Add(model);
            }

            await _context.SaveChangesAsync();
            return Ok(model);
        }

        [HttpDelete("{id}")]
        public async Task<IActionResult> RemoveClassTeacher(int id)
        {
            var item = await _context.ClassTeacherMappings.FindAsync(id);
            if (item == null) return NotFound();
            _context.ClassTeacherMappings.Remove(item);
            await _context.SaveChangesAsync();
            return Ok();
        }
    }
}
