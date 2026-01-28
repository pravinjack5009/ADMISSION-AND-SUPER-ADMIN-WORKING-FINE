using System;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using SchoolERP.Core.Entities;
using SchoolERP.Infrastructure.Data;

namespace SchoolERP.API.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize]
    public class StudentAdmissionController : ControllerBase
    {
        private readonly SchoolDbContext _context;
        private readonly IWebHostEnvironment _env;

        public StudentAdmissionController(SchoolDbContext context, IWebHostEnvironment env)
        {
            _context = context;
            _env = env;
        }

        private Guid GetSchoolId()
        {
            var claim = User.FindFirst("SchoolId")?.Value;
            if (string.IsNullOrEmpty(claim) || !Guid.TryParse(claim, out var schoolId))
                throw new UnauthorizedAccessException("SchoolId not found in token");
            return schoolId;
        }

        [HttpGet("{id}")]
        public async Task<IActionResult> GetStudentAdmission(Guid id)
        {
            var schoolId = GetSchoolId();
            var student = await _context.StudentMasters
                .Include(s => s.Documents)
                .ThenInclude(d => d.DocumentType)
                .FirstOrDefaultAsync(s => s.StudentId == id && s.SchoolId == schoolId);

            if (student == null) return NotFound();

            return Ok(student);
        }

        [HttpGet]
        public async Task<IActionResult> GetStudents([FromQuery] int? classId, [FromQuery] int? sectionId)
        {
            var schoolId = GetSchoolId();
            var query = _context.StudentMasters
                .Include(s => s.Class)
                .Include(s => s.Section)
                .Where(s => s.SchoolId == schoolId) // Filter by school
                .AsQueryable();

            if (classId.HasValue) query = query.Where(s => s.ClassId == classId);
            if (sectionId.HasValue) query = query.Where(s => s.SectionId == sectionId);

            var list = await query.Select(s => new {
                s.StudentId,
                s.FirstName,
                s.LastName,
                s.AdmissionNo,
                s.FatherName,
                s.Mobile,
                s.Gender,
                s.StudentPhotoUrl,
                ClassName = s.Class != null ? s.Class.ClassName : "", 
                SectionName = s.Section != null ? s.Section.SectionName : "",
                s.AdmissionStatus
            }).ToListAsync();

            return Ok(list);
        }

        [HttpPost("save")]
        public async Task<IActionResult> SaveAdmission([FromBody] StudentMaster model)
        {
            Console.WriteLine($"--> SaveAdmission Reached. StudentId: {model?.StudentId}, Name: {model?.FirstName}");

            foreach (var claim in User.Claims)
            {
                Console.WriteLine($"Claim: {claim.Type} = {claim.Value}");
            }

            try
            {
                var schoolId = GetSchoolId();
                Console.WriteLine($"SchoolId resolved: {schoolId}");
                
                Console.WriteLine($"Model: Name={model.FirstName}, ClassId={model.ClassId}, SectionId={model.SectionId}, Year={model.AcademicYearId}");


            // If StudentId is empty or new, create. Else Update.
            var isNew = model.StudentId == Guid.Empty;
            Console.WriteLine($"IsNew: {isNew}, Incoming StudentId: {model.StudentId}");

                // Check if exists by ID if provided
            // Check if exists by ID if provided
            StudentMaster existing = null;
            if (!isNew)
            {
                 existing = await _context.StudentMasters
                    .Include(s => s.Documents)
                    .FirstOrDefaultAsync(s => s.StudentId == model.StudentId && s.SchoolId == schoolId); 
                
                if (existing == null) 
                {
                    return NotFound($"Student {model.StudentId} not found");
                }
            }

            if (existing == null)
            {
                // Create
                if (model.StudentId == Guid.Empty) model.StudentId = Guid.NewGuid();
                model.EnrollmentDate = DateTime.UtcNow;
                model.SchoolId = schoolId; // Enforce SchoolId

                // Sanitize Foreign Keys (Convert 0 to null)
                if (model.ReligionId == 0) model.ReligionId = null;
                if (model.CasteCategoryId == 0) model.CasteCategoryId = null;
                if (model.CasteId == 0) model.CasteId = null;
                if (model.StudentCategoryId == 0) model.StudentCategoryId = null;
                if (model.FeeConcessionId == 0) model.FeeConcessionId = null;

                _context.StudentMasters.Add(model);
            }
            else
            {
                // Update basic fields
                existing.FirstName = model.FirstName;
                existing.LastName = model.LastName;
                existing.DateOfBirth = model.DateOfBirth;
                existing.Gender = model.Gender;
                existing.FatherName = model.FatherName;
                existing.MotherName = model.MotherName;
                existing.Mobile = model.Mobile;
                existing.Email = model.Email;
                
                existing.AcademicYearId = model.AcademicYearId;
                existing.ClassId = model.ClassId;
                existing.SectionId = model.SectionId;
                existing.RollNo = model.RollNo;
                
                existing.ReligionId = model.ReligionId;
                existing.CasteCategoryId = model.CasteCategoryId;
                existing.CasteId = model.CasteId;
                existing.StudentCategoryId = model.StudentCategoryId;
                existing.FeeConcessionId = model.FeeConcessionId;
                
                existing.AdmissionStatus = model.AdmissionStatus;
                
                // Update Documents
                // Naive approach: clear and re-add, or merge.
                // Let's merge: Add new ones, matching by DocumentTypeId
                if (model.Documents != null)
                {
                    foreach (var doc in model.Documents)
                    {
                        var existDoc = existing.Documents.FirstOrDefault(d => d.DocumentTypeId == doc.DocumentTypeId);
                        if (existDoc != null)
                        {
                            existDoc.DocumentPath = doc.DocumentPath;
                            existDoc.IsVerified = doc.IsVerified;
                        }
                        else
                        {
                            doc.StudentId = existing.StudentId;
                            // StudentDocument relies on Student for School context
                            _context.StudentDocuments.Add(doc);
                        }
                    }
                }
            }

                await _context.SaveChangesAsync();
                Console.WriteLine("successfully saved admission: " + model.StudentId);
                return Ok(model.StudentId);
            }
            catch (Exception ex)
            {
                 Console.WriteLine("EXCEPTION IN SAVE ADMISSION: " + ex.Message);
                 Console.WriteLine(ex.StackTrace);
                 return StatusCode(500, new { error = ex.Message });
            }
        }

        [HttpPost("upload")]
        public async Task<IActionResult> UploadDocument(IFormFile file)
        {
            if (file == null || file.Length == 0)
                return BadRequest("No file uploaded");

            var uploadsFolder = Path.Combine(_env.WebRootPath ?? Directory.GetCurrentDirectory(), "uploads", "documents");
            if (!Directory.Exists(uploadsFolder))
                Directory.CreateDirectory(uploadsFolder);

            var uniqueFileName = Guid.NewGuid().ToString() + "_" + file.FileName;
            var filePath = Path.Combine(uploadsFolder, uniqueFileName);

            using (var stream = new FileStream(filePath, FileMode.Create))
            {
                await file.CopyToAsync(stream);
            }

            // Return relative path
            var relativePath = "/uploads/documents/" + uniqueFileName;
            return Ok(new { path = relativePath });
        }
    }
}
