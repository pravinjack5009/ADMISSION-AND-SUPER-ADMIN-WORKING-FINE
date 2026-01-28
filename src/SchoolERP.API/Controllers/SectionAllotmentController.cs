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
    public class SectionAllotmentController : ControllerBase
    {
        private readonly SchoolDbContext _context;

        public SectionAllotmentController(SchoolDbContext context)
        {
            _context = context;
        }

        // 1. Bulk Allocate Section
        [HttpPost("allocate")]
        public async Task<IActionResult> AllocateSection([FromBody] AllocateRequest request)
        {
            if (request.StudentIds == null || !request.StudentIds.Any()) 
                return BadRequest("No students selected");

            var students = await _context.StudentMasters
                .Where(x => request.StudentIds.Contains(x.StudentId))
                .ToListAsync();

            // Validate Section exists and belongs to correct Class (optional but good)
            var section = await _context.SectionMasters.FindAsync(request.SectionId);
            if(section == null) return NotFound("Section not found");
            if (section.ClassId != request.ClassId) return BadRequest("Section does not belong to the selected Class");

            foreach (var student in students)
            {
                // Ensure student is in the target class
                if (student.ClassId != request.ClassId) continue; // Skip mismatch or Error?

                student.SectionId = request.SectionId;
                student.SectionName = section.SectionName; // Update denormalized
                // student.RollNo could be reset or kept? Usually allocating to new section implies no roll no yet or needs update.
                // Keeping existing logic simple.
            }

            await _context.SaveChangesAsync();
            return Ok(new { Count = students.Count, Message = "Allocated Successfully" });
        }

        // 2. Change Section (Single)
        [HttpPost("change-section")]
        public async Task<IActionResult> ChangeSection([FromBody] ChangeSectionRequest request)
        {
            var student = await _context.StudentMasters.FindAsync(request.StudentId);
            if (student == null) return NotFound("Student not found");

            var newSection = await _context.SectionMasters.FindAsync(request.NewSectionId);
            if (newSection == null) return NotFound("Section not found");

            // Update
            student.SectionId = request.NewSectionId;
            student.SectionName = newSection.SectionName;
            student.RollNo = null; // Reset roll number on section change usually

            await _context.SaveChangesAsync();
            return Ok(new { Message = "Section Changed Successfully" });
        }

        // 3. Unallocate (Remove Section)
        [HttpPost("unallocate")]
        public async Task<IActionResult> UnallocateSection([FromBody] List<Guid> studentIds)
        {
             var students = await _context.StudentMasters
                .Where(x => studentIds.Contains(x.StudentId))
                .ToListAsync();
            
            foreach(var s in students)
            {
                s.SectionId = null;
                s.SectionName = null;
                s.RollNo = null;
            }

            await _context.SaveChangesAsync();
            return Ok(new { Count = students.Count, Message = "Unallocated Successfully" });
        }


        // 4. Update Roll Numbers (Auto)
        [HttpPost("auto-roll-numbers")]
        public async Task<IActionResult> AutoGenerateRollNumbers([FromBody] RollNumberRequest request)
        {
            var students = await _context.StudentMasters
                .Where(x => x.AcademicYearId == request.AcademicYearId 
                         && x.ClassId == request.ClassId 
                         && x.SectionId == request.SectionId)
                .OrderBy(x => x.FirstName).ThenBy(x => x.LastName) // Alphabetical
                .ToListAsync();

            int roll = 1;
            foreach (var s in students)
            {
                s.RollNo = roll++;
            }

            await _context.SaveChangesAsync();
            return Ok(new { Count = students.Count, Message = "Roll Numbers Generated" });
        }
        
        // 5. Promote Students (Transactional with History)
        [HttpPost("promote")]
        public async Task<IActionResult> PromoteStudents([FromBody] PromotionRequest request)
        {
            using var transaction = await _context.Database.BeginTransactionAsync();
            try 
            {
                var students = await _context.StudentMasters
                    .Where(x => request.StudentIds.Contains(x.StudentId))
                    .ToListAsync();

                var historyRecords = new List<StudentAcademicHistory>();

                foreach(var s in students)
                {
                    // 1. Create History Record (Snapshot of OLD state)
                    if (s.AcademicYearId.HasValue && s.ClassId.HasValue)
                    {
                        historyRecords.Add(new StudentAcademicHistory
                        {
                            StudentId = s.StudentId,
                            SchoolId = s.SchoolId,
                            AcademicYearId = s.AcademicYearId.Value,
                            ClassId = s.ClassId.Value,
                            SectionId = s.SectionId,
                            RollNo = s.RollNo,
                            ResultStatus = "Promoted",
                            Remarks = $"Promoted to Class {request.TargetClassId} in {DateTime.Now.Year}"
                        });
                    }

                    // 2. Update Student (NEW state)
                    s.AcademicYearId = request.TargetAcademicYearId;
                    s.ClassId = request.TargetClassId;
                    s.ClassName = request.TargetClassName; // Need to fetch or pass? Passing for speed/consistency.
                    s.SectionId = null; // Reset Section
                    s.SectionName = null;
                    s.RollNo = null;
                    s.AcademicYear = request.TargetAcademicYearName;
                }

                await _context.StudentAcademicHistories.AddRangeAsync(historyRecords);
                await _context.SaveChangesAsync();
                await transaction.CommitAsync();

                return Ok(new { Count = students.Count, Message = "Students Promoted Successfully" });
            }
            catch(Exception ex)
            {
                await transaction.RollbackAsync();
                return StatusCode(500, $"Promotion Failed: {ex.Message}");
            }
        }
    }

    // DTOs
    public class AllocateRequest
    {
        public int ClassId { get; set; }
        public int SectionId { get; set; }
        public List<Guid> StudentIds { get; set; }
    }

    public class ChangeSectionRequest
    {
        public Guid StudentId { get; set; }
        public int NewSectionId { get; set; }
    }

    public class RollNumberRequest
    {
        public int AcademicYearId { get; set; }
        public int ClassId { get; set; }
        public int SectionId { get; set; }
    }

    public class PromotionRequest
    {
        public List<Guid> StudentIds { get; set; }
        public int TargetAcademicYearId { get; set; }
        public string TargetAcademicYearName { get; set; }
        public int TargetClassId { get; set; }
        public string TargetClassName { get; set; }
    }
}
