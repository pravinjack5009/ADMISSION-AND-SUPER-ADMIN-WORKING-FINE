using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using SchoolERP.Infrastructure.Data;
using System;
using System.Threading.Tasks;

namespace SchoolERP.API.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize(Roles = "SchoolAdmin,Admin")]
    public class CertificateController : ControllerBase
    {
        private readonly SchoolDbContext _context;

        public CertificateController(SchoolDbContext context)
        {
            _context = context;
        }

        [HttpGet("types")]
        public IActionResult GetCertificateTypes()
        {
            return Ok(new[]
            {
                new { Id = "Bonafide", Name = "Bonafide Certificate" },
                new { Id = "Study", Name = "Study Certificate" },
                new { Id = "Conduct", Name = "Conduct Certificate" },
                new { Id = "TC", Name = "Transfer Certificate" }
            });
        }

        [HttpPost("generate")]
        public async Task<IActionResult> GenerateCertificate([FromBody] GenerateCertificateRequest request)
        {
            var student = await _context.StudentMasters
                //.Include(s => s.Class)
                //.Include(s => s.Section)
                .Include(s => s.School)
                //.Include(s => s.Admission) // For TC specific details like reason for leaving if stored
                .FirstOrDefaultAsync(s => s.StudentId == request.StudentId);

            if (student == null) return NotFound("Student not found");

            // Common Data
            var data = new
            {
                CertificateType = request.Type,
                Date = DateTime.Now.ToString("dd MMMM yyyy"),
                SchoolName = student.School?.SchoolName ?? "School ERP High School",
                SchoolAddress = student.School?.Address ?? "123, Education Street, City - 500001",
                StudentName = $"{student.FirstName} {student.LastName}",
                FatherName = student.FatherName,
                AdmissionNo = student.AdmissionNo,
                // Class = $"{student.ClassName} - {student.SectionName}",
                // AcademicYear = student.AcademicYear,
                GeneratedBy = User.Identity?.Name,
                
                // Specific content placeholders
                Content = "",
                // TC Specifics
                Dob = student.DateOfBirth.ToString("dd-MM-yyyy"),
                Nationality = "Indian", // From admission if available
                Religion = "Hindu", // placeholder
                ReasonForLeaving = request.Remarks ?? "Parent's Request",
                PromotionStatus = "Qualified for promotion to higher class"
            };

            return Ok(data);
        }
    }

    public class GenerateCertificateRequest
    {
        public Guid StudentId { get; set; }
        public string Type { get; set; }
        public string Remarks { get; set; }
    }
}
