using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using SchoolERP.Core.DTOs;
using SchoolERP.Core.Entities;
using SchoolERP.Core.Enums;
using SchoolERP.Infrastructure.Data;
using System;
using System.Linq;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Hosting;
using System.IO;
using SchoolERP.Core.Interfaces;

namespace SchoolERP.API.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize(Roles = "SchoolAdmin,Admin")]
    public class AdmissionController : ControllerBase
    {
        private readonly SchoolDbContext _context;
        private readonly UserManager<ApplicationUser> _userManager;
        private readonly IWebHostEnvironment _env;
        private readonly IAdmissionService _admissionService;

        public AdmissionController(SchoolDbContext context, UserManager<ApplicationUser> userManager, IWebHostEnvironment env, IAdmissionService admissionService)
        {
            _context = context;
            _userManager = userManager;
            _env = env;
            _admissionService = admissionService;
        }

        // Helper: Get Current User's SchoolId
        private async Task<Guid> GetSchoolId()
        {
            var user = await _userManager.GetUserAsync(User);
            return user?.SchoolId ?? Guid.Empty;
        }

        // Helper: Ensure Module Access
        private async Task<bool> CheckModuleAccess(Guid schoolId)
        {
            var module = await _context.SchoolModules
                .FirstOrDefaultAsync(m => m.SchoolId == schoolId && (m.ModuleName == "Admission" || m.ModuleName == "Admissions") && m.IsEnabled);
            return module != null;
        }

        // GET: api/Admission
        [HttpGet]
        public async Task<IActionResult> GetAllAdmissions([FromQuery] string status, [FromQuery] string classApplied)
        {
            var schoolId = await GetSchoolId();
            if (schoolId == Guid.Empty) return Unauthorized();

            if (!await CheckModuleAccess(schoolId)) return Forbid("Admission module is not enabled.");

            var query = _context.StudentAdmissions.Where(a => a.SchoolId == schoolId);

            if (!string.IsNullOrEmpty(status) && Enum.TryParse<AdmissionStatus>(status, true, out var statusEnum))
            {
                query = query.Where(a => a.Status == statusEnum);
            }

            if (!string.IsNullOrEmpty(classApplied))
            {
                query = query.Where(a => a.ClassApplied == classApplied);
            }

            var list = await query.OrderByDescending(a => a.CreatedAt).ToListAsync();
            return Ok(list);
        }

        // GET: api/Admission/stats
        [HttpGet("stats")]
        public async Task<IActionResult> GetAdmissionStats()
        {
            var schoolId = await GetSchoolId();
            if (schoolId == Guid.Empty) return Unauthorized();
            if (!await CheckModuleAccess(schoolId)) return Forbid("Admission module is not enabled.");

            var stats = await _context.StudentAdmissions
                .Where(a => a.SchoolId == schoolId)
                .GroupBy(a => a.Status)
                .Select(g => new { Status = g.Key, Count = g.Count() })
                .ToListAsync();

            var total = await _context.StudentAdmissions.CountAsync(a => a.SchoolId == schoolId);

            return Ok(new
            {
                TotalApplications = total,
                PendingReview = stats.FirstOrDefault(s => s.Status == AdmissionStatus.Submitted)?.Count ?? 0,
                Admitted = stats.FirstOrDefault(s => s.Status == AdmissionStatus.Approved)?.Count ?? 0,
                Drafts = stats.FirstOrDefault(s => s.Status == AdmissionStatus.Draft)?.Count ?? 0,
                Rejected = stats.FirstOrDefault(s => s.Status == AdmissionStatus.Rejected)?.Count ?? 0
            });
        }

        // GET: api/Admission/{id}
        [HttpGet("{id:guid}")]
        public async Task<IActionResult> GetAdmission(Guid id)
        {
            var schoolId = await GetSchoolId();
            if (!await CheckModuleAccess(schoolId)) return Forbid();

            var admission = await _context.StudentAdmissions
                .FirstOrDefaultAsync(a => a.AdmissionId == id && a.SchoolId == schoolId);

            if (admission == null) return NotFound();

            return Ok(admission);
        }

        // POST: api/Admission
        [HttpPost]
        public async Task<IActionResult> CreateAdmission([FromBody] CreateAdmissionDto dto)
        {
            try
            {
                var schoolId = await GetSchoolId();
                if (schoolId == Guid.Empty) return Unauthorized();
                if (!await CheckModuleAccess(schoolId)) return Forbid("Admission module is not enabled.");

                // Determine Academic Year (Mock logic or input)
                var year = dto.AcademicYear ?? $"{DateTime.Now.Year}-{DateTime.Now.Year + 1}";

                // Auto-Generate Application No
                var count = await _context.StudentAdmissions.CountAsync(a => a.SchoolId == schoolId) + 1;
                var appNo = $"ADM-{DateTime.Now.Year}-{count:D3}";

                var admission = new StudentAdmission
                {
                    SchoolId = schoolId,
                    ApplicationNo = appNo,
                    AcademicYearId = dto.AcademicYearId, 
                    AcademicYear = dto.AcademicYear,
                    ClassId = dto.ClassId, 
                    ClassApplied = dto.ClassApplied,
                    Status = AdmissionStatus.Submitted,

                    FirstName = dto.FirstName,
                    LastName = dto.LastName,
                    DateOfBirth = dto.DateOfBirth,
                    Gender = dto.Gender,
                    Nationality = dto.Nationality,
                    Religion = dto.Religion,
                    Community = dto.Community,
                    AadhaarNo = dto.AadhaarNo,
                    BloodGroup = dto.BloodGroup,
                    MotherTongue = dto.MotherTongue,
                    IdentificationMark1 = dto.IdentificationMark1,
                    IdentificationMark2 = dto.IdentificationMark2,

                    FatherName = dto.FatherName,
                    FatherMobile = dto.FatherMobile,
                    FatherEmail = dto.FatherEmail,
                    FatherOccupation = dto.FatherOccupation,
                    FatherQualification = dto.FatherQualification,
                    FatherAnnualIncome = dto.FatherAnnualIncome,

                    MotherName = dto.MotherName,
                    MotherMobile = dto.MotherMobile,
                    MotherEmail = dto.MotherEmail,
                    MotherOccupation = dto.MotherOccupation,
                    MotherQualification = dto.MotherQualification,
                    MotherAnnualIncome = dto.MotherAnnualIncome,

                    GuardianName = dto.GuardianName,
                    GuardianMobile = dto.GuardianMobile,
                    GuardianRelation = dto.GuardianRelation,

                    PrimaryEmail = dto.FatherEmail ?? dto.MotherEmail,

                    PermanentAddress = dto.PermanentAddress,
                    PermanentCity = dto.PermanentCity,
                    PermanentState = dto.PermanentState,
                    PermanentPincode = dto.PermanentPincode,

                    CommunicationAddress = dto.CommunicationAddress,
                    CommunicationCity = dto.CommunicationCity,
                    CommunicationState = dto.CommunicationState,
                    CommunicationPincode = dto.CommunicationPincode,

                    PreviousSchoolName = dto.PreviousSchoolName,
                    PreviousClass = dto.PreviousClass,

                    StudentPhotoUrl = await SaveImage(dto.StudentPhotoUrl, "student"),
                    FatherPhotoUrl = await SaveImage(dto.FatherPhotoUrl, "father"),
                    MotherPhotoUrl = await SaveImage(dto.MotherPhotoUrl, "mother"),

                    CreatedBy = _userManager.GetUserId(User),
                    CreatedAt = DateTime.UtcNow
                };

                _context.StudentAdmissions.Add(admission);
                await _context.SaveChangesAsync();

                return Ok(new { Message = "Admission created successfully", AdmissionId = admission.AdmissionId, ApplicationNo = appNo });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { Error = ex.Message, Stack = ex.StackTrace, Inner = ex.InnerException?.Message });
            }
        }



        // PUT: api/Admission/{id}
        [HttpPut("{id}")]
        public async Task<IActionResult> UpdateAdmission(Guid id, [FromBody] CreateAdmissionDto dto)
        {
            var schoolId = await GetSchoolId();
            if (!await CheckModuleAccess(schoolId)) return Forbid();

            var admission = await _context.StudentAdmissions.FirstOrDefaultAsync(a => a.AdmissionId == id && a.SchoolId == schoolId);
            if (admission == null) return NotFound();

            // Allow editing even if Approved (User Request)
            // Note: This does NOT automatically sync to StudentMaster if already created.
            
            admission.FirstName = dto.FirstName;
            admission.LastName = dto.LastName;
            admission.DateOfBirth = dto.DateOfBirth;
            admission.Gender = dto.Gender;
            admission.FatherName = dto.FatherName;
            admission.MotherName = dto.MotherName;
            admission.FatherMobile = dto.FatherMobile;
            admission.MotherMobile = dto.MotherMobile;
            admission.FatherEmail = dto.FatherEmail;
            admission.PermanentAddress = dto.PermanentAddress;
            admission.PermanentCity = dto.PermanentCity;
            admission.PermanentPincode = dto.PermanentPincode;
            // ... map other fields as needed for MVP ...

            admission.UpdatedAt = DateTime.UtcNow;
            await _context.SaveChangesAsync();
            return Ok(new { Message = "Admission updated successfully" });
        }

        // PATCH: api/Admission/{id}/status
        [HttpPatch("{id}/status")]
        public async Task<IActionResult> UpdateStatus(Guid id, [FromBody] UpdateAdmissionStatusDto dto)
        {
            var schoolId = await GetSchoolId();
            if (!await CheckModuleAccess(schoolId)) return Forbid();

            var admission = await _context.StudentAdmissions
                .FirstOrDefaultAsync(a => a.AdmissionId == id && a.SchoolId == schoolId);

            if (admission == null) return NotFound();

            // Logic: If Approved, Create Student Master record via Service
            if (dto.Status == AdmissionStatus.Approved)
            {
                try
                {
                    // Use provided ClassId/SectionId or fallback to auto-allocation
                    Guid targetClassId;
                    Guid targetSectionId;

                    if (dto.ClassId.HasValue && dto.SectionId.HasValue)
                    {
                        targetClassId = dto.ClassId.Value;
                        targetSectionId = dto.SectionId.Value;
                    }
                    else
                    {
                         // Fallback: Try to find based on ClassApplied
                        var classObj = await _context.ClassMasters.FirstOrDefaultAsync(c => c.SchoolId == schoolId && c.ClassName == admission.ClassApplied);
                        if (classObj == null) return BadRequest("Applied Class not found in Master.");

                        var sectionObj = await _context.SectionMasters.FirstOrDefaultAsync(s => s.ClassId == classObj.ClassId && s.SectionName == "A");
                        if (sectionObj == null)
                        {
                            sectionObj = await _context.SectionMasters.FirstOrDefaultAsync(s => s.ClassId == classObj.ClassId);
                            if (sectionObj == null) return BadRequest("No Section found for the applied class.");
                        }
                        targetClassId = classObj.ClassId;
                        targetSectionId = sectionObj.SectionId;
                    }

                    await _admissionService.ApproveAdmissionAsync(id, targetClassId, targetSectionId);
                    
                    return Ok(new { Message = "Admission Approved and Student Account Created." });
                }
                catch (Exception ex)
                {
                     return StatusCode(500, new { Error = ex.Message });
                }
            }
            else
            {
                // Accessing Context directly for non-approval updates (or move to service fully later)
                admission.Status = dto.Status;
                admission.UpdatedAt = DateTime.UtcNow;
                await _context.SaveChangesAsync();
                 return Ok(new { Message = "Status updated successfully", NewStatus = admission.Status });
            }
        }
        private async Task<string> SaveImage(string base64String, string prefix)
        {
            if (string.IsNullOrEmpty(base64String) || !base64String.Contains("base64,"))
                return null;

            try
            {
                var data = base64String.Substring(base64String.IndexOf(",") + 1);
                var bytes = Convert.FromBase64String(data);
                
                var webRoot = _env.WebRootPath ?? Path.Combine(Directory.GetCurrentDirectory(), "wwwroot");
                var uploadsFolder = Path.Combine(webRoot, "uploads", "admissions");
                if (!Directory.Exists(uploadsFolder)) Directory.CreateDirectory(uploadsFolder);

                var fileName = $"{prefix}_{Guid.NewGuid()}.jpg";
                var filePath = Path.Combine(uploadsFolder, fileName);
                
                await System.IO.File.WriteAllBytesAsync(filePath, bytes);
                
                return $"/uploads/admissions/{fileName}";
            }
            catch
            {
                return null; // Fail gracefully
            }
        }
    }
}
