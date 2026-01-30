using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using SchoolERP.Core.DTOs.Staff;
using SchoolERP.Core.Entities;
using SchoolERP.Infrastructure.Data;
using System;
using System.IO;
using System.Linq;
using System.Threading.Tasks;

namespace SchoolERP.API.Controllers
{
    [Route("api/staff")]
    [ApiController]
    [Authorize]
    public class StaffController : ControllerBase
    {
        private readonly SchoolDbContext _context;

        public StaffController(SchoolDbContext context)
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

        // POST: api/staff/register
        [HttpPost("register")]
        public async Task<IActionResult> RegisterStaff([FromBody] StaffRegisterDto model)
        {
            var schoolId = GetSchoolId();

            // Check if Staff Code is provided, else auto-generate
            string staffCode = "TEMP"; 
            // In a real scenario, you might want to lock this generation or use a sequence
            // For now, we generate if not provided, or validate uniqueness if provided

            // Simple Auto-Gen Logic: EMP-YYYY-XXXX
            var year = DateTime.Now.Year;
            var lastStaff = await _context.StaffMasters
                .Where(s => s.SchoolId == schoolId && s.StaffCode.StartsWith($"EMP-{year}"))
                .OrderByDescending(s => s.StaffCode)
                .FirstOrDefaultAsync();

            int nextNum = 1;
            if (lastStaff != null)
            {
                var parts = lastStaff.StaffCode.Split('-');
                if (parts.Length == 3 && int.TryParse(parts[2], out int lastNum))
                {
                    nextNum = lastNum + 1;
                }
            }
            staffCode = $"EMP-{year}-{nextNum:D3}";

            var staff = new StaffMaster
            {
                SchoolId = schoolId,
                StaffCode = staffCode,
                StaffName = model.StaffName,
                Gender = model.Gender,
                DateOfBirth = model.DateOfBirth,
                DateOfJoining = model.DateOfJoining,
                DepartmentId = model.DepartmentId,
                DesignationId = model.DesignationId,
                QualificationId = model.QualificationId,
                EmploymentTypeId = model.EmploymentTypeId,
                Mobile = model.Mobile,
                Email = model.Email,
                CurrentAddress = model.CurrentAddress,
                PermanentAddress = model.PermanentAddress,
                AadhaarNo = model.AadhaarNo,
                PanNo = model.PanNo,
                Status = model.Status,
                ProfilePhotoPath = model.ProfilePhotoPath,
                DocumentPaths = model.DocumentPaths,
                CreatedOn = DateTime.UtcNow
            };

            _context.StaffMasters.Add(staff);
            await _context.SaveChangesAsync();

            return Ok(new { Message = "Staff registered successfully", StaffId = staff.Id, StaffCode = staffCode });
        }

        // GET: api/staff/generate-code
        [HttpGet("generate-code")]
        public async Task<IActionResult> GenerateCode()
        {
            var schoolId = GetSchoolId();
            var year = DateTime.Now.Year;
            var lastStaff = await _context.StaffMasters
                .Where(s => s.SchoolId == schoolId && s.StaffCode.StartsWith($"EMP-{year}"))
                .OrderByDescending(s => s.StaffCode)
                .FirstOrDefaultAsync();

            int nextNum = 1;
            if (lastStaff != null)
            {
                var parts = lastStaff.StaffCode.Split('-');
                if (parts.Length == 3 && int.TryParse(parts[2], out int lastNum))
                {
                    nextNum = lastNum + 1;
                }
            }
            return Ok(new { Code = $"EMP-{year}-{nextNum:D3}" });
        }

        // POST: api/staff/upload-document
        [HttpPost("upload-document")]
        public async Task<IActionResult> UploadDocument(IFormFile file, [FromQuery] string type = "document")
        {
            if (file == null || file.Length == 0)
                return BadRequest("No file uploaded");

            // Ensure directory exists
            var folderName = type == "photo" ? "staff-photos" : "staff-documents";
            var pathToSave = Path.Combine(Directory.GetCurrentDirectory(), "wwwroot", "uploads", folderName);
            
            if (!Directory.Exists(pathToSave))
                Directory.CreateDirectory(pathToSave);

            var fileName = Guid.NewGuid().ToString() + Path.GetExtension(file.FileName);
            var fullPath = Path.Combine(pathToSave, fileName);
            var dbPath = Path.Combine("uploads", folderName, fileName).Replace("\\", "/");

            using (var stream = new FileStream(fullPath, FileMode.Create))
            {
                await file.CopyToAsync(stream);
            }

            return Ok(new { dbPath });
        }

        // GET: api/staff
        [HttpGet]
        public async Task<IActionResult> GetAllStaff()
        {
            var schoolId = GetSchoolId();
            var list = await _context.StaffMasters
                .Where(s => s.SchoolId == schoolId)
                .Include(s => s.Department)
                .Include(s => s.Designation)
                .Include(s => s.EmploymentType)
                .Select(s => new StaffDto
                {
                    Id = s.Id,
                    StaffCode = s.StaffCode,
                    StaffName = s.StaffName,
                    DepartmentName = s.Department != null ? s.Department.DepartmentName : "",
                    DesignationName = s.Designation != null ? s.Designation.DesignationName : "",
                    EmploymentTypeName = s.EmploymentType != null ? s.EmploymentType.TypeName : "",
                    Mobile = s.Mobile,
                    Status = s.Status,
                    ProfilePhotoPath = s.ProfilePhotoPath
                })
                .ToListAsync();
            
            return Ok(list);
        }
        
        [HttpGet("{id}")]
         public async Task<IActionResult> GetStaffById(int id)
        {
            var schoolId = GetSchoolId();
            var staff = await _context.StaffMasters
                .Where(s => s.Id == id && s.SchoolId == schoolId)
                .FirstOrDefaultAsync();

            if (staff == null) return NotFound();

            return Ok(staff);
        }
    }
}
