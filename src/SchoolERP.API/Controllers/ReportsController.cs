using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using SchoolERP.Core.DTOs.Reports;
using SchoolERP.Infrastructure.Data;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using System;
using Microsoft.AspNetCore.Authorization;

namespace SchoolERP.API.Controllers
{
    [Route("api/reports")]
    [ApiController]
    // [Authorize(Roles = "SuperAdmin,SchoolAdmin")] // Uncomment when auth is fully verified for this flow
    public class ReportsController : ControllerBase
    {
        private readonly SchoolDbContext _context;

        public ReportsController(SchoolDbContext context)
        {
            _context = context;
        }

        // 1. Admission Register
        [HttpPost("admission-register")]
        public async Task<ActionResult<List<AdmissionRegisterDto>>> GetAdmissionRegister([FromBody] ReportFilterRequest request)
        {
            var query = _context.StudentMasters
                .Include(s => s.Class)
                .Include(s => s.Section)
                .Include(s => s.CasteCategory)
                .Include(s => s.Religion)
                .AsNoTracking()
                .AsQueryable();

            if (request.AcademicYearId.HasValue)
                query = query.Where(s => s.AcademicYearId == request.AcademicYearId);

            if (request.ClassId.HasValue)
                query = query.Where(s => s.ClassId == request.ClassId);

            if (request.SectionId.HasValue)
                query = query.Where(s => s.SectionId == request.SectionId);

            var result = await query.Select(s => new AdmissionRegisterDto
            {
                AdmissionNo = s.AdmissionNo,
                StudentName = s.FirstName + " " + s.LastName,
                ClassSection = s.Class.ClassName + " - " + (s.Section != null ? s.Section.SectionName : ""),
                FatherName = s.FatherName,
                MotherName = s.MotherName,
                DOB = s.DateOfBirth,
                Gender = s.Gender,
                CasteCategory = s.CasteCategory != null ? s.CasteCategory.CategoryName : "",
                Religion = s.Religion != null ? s.Religion.ReligionName : "",
                Mobile = s.Mobile,
                EnrollmentDate = s.EnrollmentDate,
                // Address = s.Address // Need to be added to StudentMaster if missing
            }).ToListAsync();

            return Ok(result);
        }

        // 2, 3, 4. Certificates (Bonafide, Student Data, Study)
        [HttpGet("certificate/{studentId}")]
        public async Task<ActionResult<StudentCertificateDto>> GetCertificateData(Guid studentId)
        {
            var student = await _context.StudentMasters
                .Include(s => s.Class)
                .Include(s => s.Section)
                .Include(s => s.AcademicYearObj)
                .Include(s => s.Religion)
                .Include(s => s.Caste)
                .AsNoTracking()
                .FirstOrDefaultAsync(s => s.StudentId == studentId);

            if (student == null) return NotFound("Student not found");

            var dto = new StudentCertificateDto
            {
                AdmissionNo = student.AdmissionNo,
                StudentName = student.FirstName + " " + student.LastName,
                FatherName = student.FatherName,
                MotherName = student.MotherName,
                DOB = student.DateOfBirth,
                ClassName = student.Class?.ClassName,
                SectionName = student.Section?.SectionName,
                AcademicYear = student.AcademicYearObj?.YearName,
                Religion = student.Religion?.ReligionName,
                Caste = student.Caste?.CasteName,
                DateOfIssue = DateTime.UtcNow
            };

            return Ok(dto);
        }

        // ... existing code ...

        // 8. Class Teacher Report
        [HttpGet("class-teachers/{academicYearId}")]
        public async Task<ActionResult<List<ClassTeacherReportDto>>> GetClassTeacherReport(int academicYearId)
        {
            var teachers = await _context.ClassTeacherMappings
                .Include(ct => ct.Class)
                .Include(ct => ct.Section)
                .Include(ct => ct.Staff)
                .Where(ct => ct.AcademicYearId == academicYearId)
                .AsNoTracking()
                .Select(ct => new ClassTeacherReportDto
                {
                    ClassName = ct.Class.ClassName,
                    SectionName = ct.Section.SectionName,
                    TeacherName = ct.Staff.StaffName,
                    StudentCount = _context.StudentMasters.Count(s => 
                        s.AcademicYearId == academicYearId && 
                        s.ClassId == ct.ClassId && 
                        s.SectionId == ct.SectionId && 
                        s.IsActive)
                })
                .ToListAsync();

            return Ok(teachers);
        }

        // 9. Student Attendance Report (Individual)
        [HttpPost("student-attendance")]
        public async Task<ActionResult<StudentAttendanceReportDto>> GetStudentAttendance([FromBody] ReportFilterRequest request)
        {
            if (!request.StudentId.HasValue || !request.AcademicYearId.HasValue)
                return BadRequest("StudentId and AcademicYearId are required");

            var records = await _context.StudentAttendances
                .Where(a => a.StudentId == request.StudentId.Value && a.AcademicYearId == request.AcademicYearId)
                .AsNoTracking()
                .ToListAsync();

            var student = await _context.StudentMasters.FindAsync(request.StudentId.Value);

    // ... existing code ...


            var totalDays = records.Count;
            var presentDays = records.Count(r => r.Status == "Present" || r.Status == "Late");
            var absentDays = records.Count(r => r.Status == "Absent");

            return Ok(new StudentAttendanceReportDto
            {
                StudentId = student.StudentId,
                StudentName = $"{student.FirstName} {student.LastName}",
                AdmissionNo = student.AdmissionNo,
                TotalWorkingDays = totalDays,
                PresentDays = presentDays,
                AbsentDays = absentDays,
                AttendancePercentage = totalDays > 0 ? (double)presentDays / totalDays * 100 : 0
            });
        }
        
        // 12. Daily Attendance Report
        [HttpPost("daily-attendance")]
        public async Task<ActionResult<DailyAttendanceDto>> GetDailyAttendance([FromBody] ReportFilterRequest request)
        {
            if (!request.ClassId.HasValue || !request.SectionId.HasValue || !request.FromDate.HasValue)
                return BadRequest("Class, Section and Date are required"); // Using FromDate as the specific Date

            var date = request.FromDate.Value.Date;

            var attendance = await _context.StudentAttendances
                .Include(a => a.Student)
                .Include(a => a.Class)
                .Include(a => a.Section)
                .Where(a => a.ClassId == request.ClassId && 
                            a.SectionId == request.SectionId && 
                            a.AttendanceDate.Date == date)
                .AsNoTracking()
                .ToListAsync();

            // Total students in that class section currently
            var totalStudents = await _context.StudentMasters
                .CountAsync(s => s.ClassId == request.ClassId && s.SectionId == request.SectionId && s.IsActive);

            var present = attendance.Count(a => a.Status == "Present" || a.Status == "Late");
            var absentees = attendance.Where(a => a.Status == "Absent")
                                      .Select(a => $"{a.Student.FirstName} {a.Student.LastName}")
                                      .ToList();

            var className = attendance.FirstOrDefault()?.Class?.ClassName ?? "";
            var sectionName = attendance.FirstOrDefault()?.Section?.SectionName ?? "";

            return Ok(new DailyAttendanceDto
            {
                Date = date,
                ClassName = className,
                SectionName = sectionName,
                TotalStudents = totalStudents,
                PresentCount = present,
                AbsentCount = absentees.Count,
                Absentees = absentees
            });
        }

        // 13. Student Birthday Report
        [HttpPost("birthdays")]
        public async Task<ActionResult<List<BirthdayReportDto>>> GetBirthdays([FromBody] ReportFilterRequest request)
        {
            var query = _context.StudentMasters
                .Include(s => s.Class)
                .Include(s => s.Section)
                .Where(s => s.IsActive)
                .AsNoTracking();

            if (request.Month.HasValue)
                query = query.Where(s => s.DateOfBirth.Month == request.Month.Value);

            if (request.ClassId.HasValue)
                query = query.Where(s => s.ClassId == request.ClassId);

            var result = await query.Select(s => new BirthdayReportDto
            {
                StudentName = $"{s.FirstName} {s.LastName}",
                ClassName = s.Class.ClassName,
                SectionName = s.Section.SectionName,
                DOB = s.DateOfBirth,
                PhotoUrl = s.StudentPhotoUrl
            }).OrderBy(s => s.DOB.Day).ToListAsync();

            return Ok(result);
        }

        // 6. Class Wise Student Details
        [HttpPost("class-wise-details")]
        public async Task<ActionResult<List<ClassWiseStudentDto>>> GetClassWiseDetails([FromBody] ReportFilterRequest request)
        {
            var query = _context.StudentMasters
                .Include(s => s.Class)
                .Include(s => s.Section)
                .Where(s => s.IsActive);

            if (request.AcademicYearId.HasValue)
                query = query.Where(s => s.AcademicYearId == request.AcademicYearId);

            if (request.ClassId.HasValue)
                query = query.Where(s => s.ClassId == request.ClassId);

            var grouped = await query
                .GroupBy(s => new { s.Class.ClassName, s.Section.SectionName })
                .Select(g => new ClassWiseStudentDto
                {
                    ClassName = g.Key.ClassName,
                    SectionName = g.Key.SectionName,
                    BoysCount = g.Count(s => s.Gender == "Male"),
                    GirlsCount = g.Count(s => s.Gender == "Female"),
                    TotalCount = g.Count(),
                    Students = g.Select(s => new AdmissionRegisterDto
                    {
                         AdmissionNo = s.AdmissionNo,
                         StudentName = s.FirstName + " " + s.LastName,
                         Gender = s.Gender,
                         Mobile = s.Mobile
                    }).ToList()
                })
                .ToListAsync();

            return Ok(grouped);
        }

        // 10. 100% Attendance Report
        [HttpPost("100-percent-attendance")]
        public async Task<ActionResult<List<StudentAttendanceReportDto>>> Get100PercentAttendance([FromBody] ReportFilterRequest request)
        {
             if (!request.AcademicYearId.HasValue)
                return BadRequest("Academic Year is required");

             // 1. Get Total Working Days for the Academic Year (Assume calculated per Class or Globally)
             // Simplified: Get count distinct dates from Attendance
             var totalDays = await _context.StudentAttendances
                 .Where(a => a.AcademicYearId == request.AcademicYearId.Value)
                 .Select(a => a.AttendanceDate)
                 .Distinct()
                 .CountAsync();
             
             if (totalDays == 0) return Ok(new List<StudentAttendanceReportDto>());

             // 2. Get Students with NO Absences
             // Alternative: Count Present = TotalDays
             // Approach: Get all students, check absences count = 0
             
             var query = _context.StudentMasters
                 .Where(s => s.AcademicYearId == request.AcademicYearId && s.IsActive)
                 .AsNoTracking();

             if (request.ClassId.HasValue)
                 query = query.Where(s => s.ClassId == request.ClassId);

             var students = await query.ToListAsync();
             var result = new List<StudentAttendanceReportDto>();

             foreach (var student in students)
             {
                 var absentCount = await _context.StudentAttendances
                     .CountAsync(a => a.StudentId == student.StudentId 
                                      && a.AcademicYearId == request.AcademicYearId 
                                      && a.Status == "Absent");
                 
                 if (absentCount == 0)
                 {
                     result.Add(new StudentAttendanceReportDto
                     {
                         StudentId = student.StudentId,
                         StudentName = $"{student.FirstName} {student.LastName}",
                         AdmissionNo = student.AdmissionNo,
                         TotalWorkingDays = totalDays,
                         PresentDays = totalDays,
                         AbsentDays = 0,
                         AttendancePercentage = 100
                     });
                 }
             }
             return Ok(result);
        }

        // 11. Yearly Attendance Report (Summary)
        [HttpPost("yearly-attendance")]
        public async Task<ActionResult<List<StudentAttendanceReportDto>>> GetYearlyAttendance([FromBody] ReportFilterRequest request)
        {
            if (!request.AcademicYearId.HasValue || !request.ClassId.HasValue)
                return BadRequest("Academic Year and Class are required");

            // Calculate for all students in the class
            var students = await _context.StudentMasters
                .Where(s => s.AcademicYearId == request.AcademicYearId && s.ClassId == request.ClassId)
                .AsNoTracking()
                .ToListAsync();

            var result = new List<StudentAttendanceReportDto>();
            
             // Optimize: Fetch all attendance for this class/year in one go
            var allAttendance = await _context.StudentAttendances
                .Where(a => a.AcademicYearId == request.AcademicYearId && a.ClassId == request.ClassId)
                .Select(a => new { a.StudentId, a.Status })
                .ToListAsync();

            var totalClassDays = allAttendance.Select(a => a.StudentId).Distinct().Any() 
                ? allAttendance.GroupBy(a => a.StudentId).Max(g => g.Count()) // Approx max days recorded
                : 0; 
            
            // Allow override if Total Days is fixed in another table (ClassWorkingDays)
            // For now, dynamic from attendance records
            
            foreach (var student in students)
            {
                var studentRecs = allAttendance.Where(a => a.StudentId == student.StudentId).ToList();
                var present = studentRecs.Count(r => r.Status == "Present" || r.Status == "Late");
                var total = studentRecs.Count; // Or use totalClassDays if we want strictly class-level

                result.Add(new StudentAttendanceReportDto
                {
                    StudentId = student.StudentId,
                    StudentName = $"{student.FirstName} {student.LastName}",
                    AdmissionNo = student.AdmissionNo,
                    TotalWorkingDays = total,
                    PresentDays = present,
                    AbsentDays = total - present,
                    AttendancePercentage = total > 0 ? (double)present / total * 100 : 0
                });
            }

            return Ok(result);
        }

        // 15. Month End Report
        [HttpPost("month-end")]
        public async Task<ActionResult<List<MonthEndReportDto>>> GetMonthEndReport([FromBody] ReportFilterRequest request)
        {
            if (!request.Month.HasValue || !request.Year.HasValue)
                return BadRequest("Month and Year are required");

            var monthStart = new DateTime(request.Year.Value, request.Month.Value, 1);
            var monthEnd = monthStart.AddMonths(1).AddDays(-1);

            var result = new List<MonthEndReportDto>();

            // 1. New Admissions
            var newAdmissions = await _context.StudentMasters
                .CountAsync(s => s.EnrollmentDate >= monthStart && s.EnrollmentDate <= monthEnd);
            result.Add(new MonthEndReportDto { Metric = "New Admissions", Count = newAdmissions });

            // 2. TC Issued
            var tcIssued = await _context.StudentTransferCertificates
                .CountAsync(t => t.DateOfIssue >= monthStart && t.DateOfIssue <= monthEnd);
            result.Add(new MonthEndReportDto { Metric = "TC Issued", Count = tcIssued });

            // 3. Fee Collection (Placeholder - assuming FeePayments entity exists or will exist)
            // var fees = _context.FeePayments.Where(...).Sum(f => f.Amount);
            // result.Add(new MonthEndReportDto { Metric = "Fees Collected", Value = fees });

            return Ok(result);
        }

        // 16. Student Strength Report
        [HttpPost("student-strength")]
        public async Task<ActionResult<List<StudentStrengthDto>>> GetStudentStrengthReport([FromBody] ReportFilterRequest request)
        {
            var query = _context.StudentMasters
                .Where(s => s.IsActive)
                 .Include(s => s.Section) // Ensure Section is loaded
                .AsNoTracking();

            if (request.AcademicYearId.HasValue)
                query = query.Where(s => s.AcademicYearId == request.AcademicYearId);

            if (request.ClassId.HasValue)
                query = query.Where(s => s.ClassId == request.ClassId);

            if (request.SectionId.HasValue)
                query = query.Where(s => s.SectionId == request.SectionId);
            
            // Status Filter (Admission Status)
            if (!string.IsNullOrEmpty(request.Status))
            {
                 // Assuming 'Status' or 'IsActive' maps, but StudentMaster doesn't have "Status" field exposed clearly in previous view.
                 // Using IsActive for now. If strictly "Applied/Approved", we might need to check another field if it exists.
            }

            var grouped = await query
                .GroupBy(s => new { s.AcademicYearId, s.AcademicYearObj.YearName, s.ClassId, s.Class.ClassName, s.SectionId, s.Section.SectionName })
                .Select(g => new StudentStrengthDto
                {
                    AcademicYearId = g.Key.AcademicYearId ?? 0,
                    AcademicYear = g.Key.YearName,
                    ClassId = g.Key.ClassId ?? 0,
                    ClassName = g.Key.ClassName,
                    SectionId = g.Key.SectionId ?? 0,
                    SectionName = g.Key.SectionName,
                    BoysCount = g.Count(s => s.Gender == "Male"),
                    GirlsCount = g.Count(s => s.Gender == "Female"),
                    TotalStudents = g.Count()
                })
                .ToListAsync();

            return Ok(grouped);
        }

        // 17. Student Detailed Report
        [HttpPost("student-detailed")]
        public async Task<ActionResult<List<StudentDetailedReportDto>>> GetStudentDetailedReport([FromBody] ReportFilterRequest request)
        {
            var query = _context.StudentMasters
                .Include(s => s.Class)
                .Include(s => s.Section)
                .AsNoTracking();

             if (request.AcademicYearId.HasValue)
                query = query.Where(s => s.AcademicYearId == request.AcademicYearId);
            
             if (request.ClassId.HasValue)
                query = query.Where(s => s.ClassId == request.ClassId);

             if (request.SectionId.HasValue)
                query = query.Where(s => s.SectionId == request.SectionId);

             if (!string.IsNullOrEmpty(request.Gender))
                 query = query.Where(s => s.Gender == request.Gender);

             if (!string.IsNullOrEmpty(request.SearchTerm)) // Search by Name or Admission No
                query = query.Where(s => s.FirstName.Contains(request.SearchTerm) || s.LastName.Contains(request.SearchTerm) || s.AdmissionNo.Contains(request.SearchTerm));

            var result = await query.Select(s => new StudentDetailedReportDto
            {
                StudentId = s.StudentId,
                AdmissionNo = s.AdmissionNo,
                StudentName = s.FirstName + " " + s.LastName,
                Gender = s.Gender,
                DOB = s.DateOfBirth,
                ClassName = s.Class.ClassName,
                SectionName = s.Section != null ? s.Section.SectionName : "",
                ParentName = s.FatherName,
                Mobile = s.Mobile,
                AdmissionStatus = s.IsActive ? "Active" : "Inactive" // Placeholder
            }).ToListAsync();

            return Ok(result);
        }

        // 18. TC Issued Report
        [HttpPost("tc-issued")]
        public async Task<ActionResult<List<TCReportDto>>> GetTCIssuedReport([FromBody] ReportFilterRequest request)
        {
            var query = _context.StudentTransferCertificates
                .Include(t => t.Student).ThenInclude(s => s.Class)
                .Include(t => t.Student).ThenInclude(s => s.Section)
                .AsNoTracking();

            if (request.FromDate.HasValue && request.ToDate.HasValue)
                query = query.Where(t => t.DateOfIssue >= request.FromDate.Value && t.DateOfIssue <= request.ToDate.Value);

             if (request.ClassId.HasValue)
                query = query.Where(t => t.Student.ClassId == request.ClassId);

            var result = await query.Select(t => new TCReportDto
            {
                StudentId = t.StudentId,
                StudentName = t.Student.FirstName + " " + t.Student.LastName,
                AdmissionNo = t.Student.AdmissionNo,
                ClassName = t.Student.Class.ClassName,
                SectionName = t.Student.Section != null ? t.Student.Section.SectionName : "",
                TCNumber = t.TCNumber,
                IssueDate = t.DateOfIssue,
                ReasonForLeaving = t.ReasonForLeaving
            }).ToListAsync();

            return Ok(result);
        }

        // 19. Bonafide Certificate Report
        [HttpPost("bonafide-issued")]
        public async Task<ActionResult<List<BonafideReportDto>>> GetBonafideIssuedReport([FromBody] ReportFilterRequest request)
        {
            var query = _context.BonafideCertificates
                .Include(c => c.Student)
                .Include(c => c.Class)
                .Include(c => c.Section)
                .AsNoTracking();

            if (request.FromDate.HasValue && request.ToDate.HasValue)
                query = query.Where(c => c.IssueDate >= request.FromDate.Value && c.IssueDate <= request.ToDate.Value);

            if (request.ClassId.HasValue)
                query = query.Where(c => c.ClassId == request.ClassId);

            var result = await query.Select(c => new BonafideReportDto
            {
                BonafideCertificateId = c.BonafideCertificateId,
                StudentName = c.Student.FirstName + " " + c.Student.LastName,
                AdmissionNo = c.Student.AdmissionNo,
                ClassName = c.Class.ClassName,
                SectionName = c.Section != null ? c.Section.SectionName : "",
                CertificateNo = c.CertificateNo,
                IssueDate = c.IssueDate,
                Purpose = c.Purpose
            }).ToListAsync();

            return Ok(result);
        }

         // 20. Conduct Certificate Report
        [HttpPost("conduct-issued")]
        public async Task<ActionResult<List<ConductReportDto>>> GetConductIssuedReport([FromBody] ReportFilterRequest request)
        {
            var query = _context.ConductCertificates
                .Include(c => c.Student)
                .Include(c => c.Class)
                .Include(c => c.Section)
                .AsNoTracking();

            if (request.FromDate.HasValue && request.ToDate.HasValue)
                query = query.Where(c => c.IssueDate >= request.FromDate.Value && c.IssueDate <= request.ToDate.Value);

            if (request.ClassId.HasValue)
                query = query.Where(c => c.ClassId == request.ClassId);

            var result = await query.Select(c => new ConductReportDto
            {
                ConductCertificateId = c.ConductCertificateId,
                StudentName = c.Student.FirstName + " " + c.Student.LastName,
                AdmissionNo = c.Student.AdmissionNo,
                ClassName = c.Class.ClassName,
                SectionName = c.Section != null ? c.Section.SectionName : "",
                ConductGrade = c.ConductGrade,
                IssueDate = c.IssueDate
            }).ToListAsync();

            return Ok(result);
        }
    }
}

