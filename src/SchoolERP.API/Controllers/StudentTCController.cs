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
    public class StudentTCController : ControllerBase
    {
        private readonly SchoolDbContext _context;

        public StudentTCController(SchoolDbContext context)
        {
            _context = context;
        }

        // GET: api/StudentTC/history
        [HttpGet("history")]
        public async Task<IActionResult> GetTCHistory()
        {
            var list = await _context.StudentTransferCertificates
                .Include(tc => tc.Student)
                .ThenInclude(s => s.Class)
                .Include(tc => tc.Student.Section)
                .OrderByDescending(tc => tc.DateOfIssue)
                .Select(tc => new
                {
                    tc.Id,
                    tc.TCNumber,
                    tc.DateOfIssue,
                    StudentName = tc.Student.FirstName + " " + tc.Student.LastName,
                    AdmissionNo = tc.Student.AdmissionNo,
                    LastClass = tc.LastClassStudied, // Or verify with Studetn.Class if needed
                    tc.ReasonForLeaving
                })
                .ToListAsync();

            return Ok(list);
        }

        // GET: api/StudentTC/next-number
        [HttpGet("next-number")]
        public async Task<IActionResult> GetNextTCNumber()
        {
            var year = DateTime.UtcNow.Year;
            var count = await _context.StudentTransferCertificates.CountAsync(t => t.DateOfIssue.Year == year);
            var next = count + 1;
            return Ok(new { tcNumber = $"TC/{year}/{next:D3}" });
        }

        // POST: api/StudentTC/generate
        [HttpPost("generate")]
        public async Task<IActionResult> GenerateTC([FromBody] TCRequestModel model)
        {
            if (!ModelState.IsValid) return BadRequest(ModelState);

            var student = await _context.StudentMasters
                .Include(s => s.Class)
                .FirstOrDefaultAsync(s => s.StudentId == model.StudentId);

            if (student == null) return NotFound("Student not found");
            if (student.IsTCIssued) return BadRequest("TC already issued for this student.");

            // Check if TC Number exists
            if (await _context.StudentTransferCertificates.AnyAsync(t => t.TCNumber == model.TCNumber))
            {
                return BadRequest($"TC Number '{model.TCNumber}' already exists.");
            }

            var tc = new StudentTransferCertificate
            {
                StudentId = model.StudentId,
                TCNumber = model.TCNumber,
                DateOfApplication = model.DateOfApplication,
                DateOfIssue = model.DateOfIssue,
                ReasonForLeaving = model.ReasonForLeaving,
                Conduct = model.Conduct,
                LastClassStudied = model.LastClassStudied ?? student.ClassName, // Fallback to current class
                IsPromoted = model.IsPromoted,
                DuesCleared = model.DuesCleared,
                Remarks = model.Remarks
            };

            // Transaction
            using (var transaction = _context.Database.BeginTransaction())
            {
                try
                {
                    _context.StudentTransferCertificates.Add(tc);
                    
                    // Update Student Status
                    student.IsActive = false;
                    student.IsTCIssued = true;

                    await _context.SaveChangesAsync();
                    await transaction.CommitAsync();

                    return Ok(new { message = "TC Generated Successfully", tcId = tc.Id });
                }
                catch (Exception ex)
                {
                    await transaction.RollbackAsync();
                    return StatusCode(500, "Failed to generate TC: " + ex.Message);
                }
            }
        }
    }

    public class TCRequestModel
    {
        public Guid StudentId { get; set; }
        public string TCNumber { get; set; }
        public DateTime DateOfApplication { get; set; }
        public DateTime DateOfIssue { get; set; }
        public string ReasonForLeaving { get; set; }
        public string Conduct { get; set; }
        public string LastClassStudied { get; set; }
        public bool IsPromoted { get; set; }
        public bool DuesCleared { get; set; }
        public string Remarks { get; set; }
    }
}
