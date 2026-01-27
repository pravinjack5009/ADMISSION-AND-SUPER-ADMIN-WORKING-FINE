using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using SchoolERP.Core.Entities;
using SchoolERP.Infrastructure.Data;
using System;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using System.Threading.Tasks;

namespace SchoolERP.API.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize]
    public class DocumentController : ControllerBase
    {
        private readonly SchoolDbContext _context;
        private readonly string _uploadPath;

        public DocumentController(SchoolDbContext context)
        {
            _context = context;
            _uploadPath = Path.Combine(Directory.GetCurrentDirectory(), "wwwroot", "uploads", "documents");
            if (!Directory.Exists(_uploadPath))
                Directory.CreateDirectory(_uploadPath);
        }

        [HttpPost("upload")]
        public async Task<IActionResult> UploadDocument([FromForm] Guid admissionId, [FromForm] string documentType, [FromForm] IFormFile file)
        {
            if (file == null || file.Length == 0)
                return BadRequest("No file uploaded.");

            var admission = await _context.StudentAdmissions.FindAsync(admissionId);
            if (admission == null)
                return NotFound("Admission record not found.");

            var fileName = $"{admissionId}_{documentType}_{DateTime.Now.Ticks}{Path.GetExtension(file.FileName)}";
            // Sanitize filename
            fileName = string.Join("_", fileName.Split(Path.GetInvalidFileNameChars()));
            
            var filePath = Path.Combine(_uploadPath, fileName);

            using (var stream = new FileStream(filePath, FileMode.Create))
            {
                await file.CopyToAsync(stream);
            }

            var doc = new AdmissionDocument
            {
                AdmissionId = admissionId,
                DocumentType = documentType,
                FileName = file.FileName,
                FilePath = $"/uploads/documents/{fileName}",
                IsVerified = false,
                UploadedAt = DateTime.Now
            };

            _context.AdmissionDocuments.Add(doc);
            await _context.SaveChangesAsync();

            return Ok(doc);
        }

        [HttpGet("{admissionId}")]
        public async Task<IActionResult> GetDocuments(Guid admissionId)
        {
            var docs = await _context.AdmissionDocuments
                .Where(d => d.AdmissionId == admissionId)
                .OrderByDescending(d => d.UploadedAt)
                .ToListAsync();

            return Ok(docs);
        }

        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteDocument(int id)
        {
            var doc = await _context.AdmissionDocuments.FindAsync(id);
            if (doc == null) return NotFound();

            // Optional: Delete physical file
            var physicalPath = Path.Combine(Directory.GetCurrentDirectory(), "wwwroot", doc.FilePath.TrimStart('/').Replace('/', Path.DirectorySeparatorChar));
            if (System.IO.File.Exists(physicalPath))
            {
                try { System.IO.File.Delete(physicalPath); } catch { }
            }

            _context.AdmissionDocuments.Remove(doc);
            await _context.SaveChangesAsync();

            return Ok();
        }
        
        [HttpPatch("{id}/verify")]
        [Authorize(Roles = "Admin,SchoolAdmin")]
        public async Task<IActionResult> VerifyDocument(int id, [FromBody] bool isVerified)
        {
             var doc = await _context.AdmissionDocuments.FindAsync(id);
             if (doc == null) return NotFound();
             
             doc.IsVerified = isVerified;
             await _context.SaveChangesAsync();
             return Ok(doc);
        }
    }
}
