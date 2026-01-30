using System;
using System.Collections.Generic;

namespace SchoolERP.Core.DTOs.Reports
{
    public class ReportFilterRequest
    {
        public int? AcademicYearId { get; set; }
        public int? ClassId { get; set; }
        public int? SectionId { get; set; }
        public Guid? StudentId { get; set; }
        public DateTime? FromDate { get; set; }
        public DateTime? ToDate { get; set; }
        public int? Month { get; set; } // 1-12
        public int? Year { get; set; }  // Calendar Year
        
        // Added for new reports
        public string Gender { get; set; }
        public string Status { get; set; } // Applied, Approved, Cancelled
        public string SearchTerm { get; set; }
        public int? Day { get; set; }
    }

    // 1. Admission Register
    public class AdmissionRegisterDto
    {
        public string AdmissionNo { get; set; }
        public string StudentName { get; set; }
        public string ClassSection { get; set; }
        public string FatherName { get; set; }
        public string MotherName { get; set; }
        public DateTime? DOB { get; set; }
        public string Gender { get; set; }
        public string CasteCategory { get; set; }
        public string Religion { get; set; }
        public string Mobile { get; set; }
        public DateTime EnrollmentDate { get; set; }
        public string Address { get; set; }
    }

    // 2-4. Certificates (Bonafide, Study, StudentData)
    public class StudentCertificateDto
    {
        public string AdmissionNo { get; set; }
        public string StudentName { get; set; }
        public string FatherName { get; set; }
        public string MotherName { get; set; }
        public DateTime DOB { get; set; }
        public string ClassName { get; set; }
        public string SectionName { get; set; }
        public string AcademicYear { get; set; }
        public string Religion { get; set; }
        public string Caste { get; set; }
        public DateTime DateOfIssue { get; set; } = DateTime.Now;
    }

    // 5. TC Report
    public class TCReportDto
    {
        public Guid StudentId { get; set; }
        public string StudentName { get; set; }
        public string AdmissionNo { get; set; }
        public string ClassName { get; set; }
        public string SectionName { get; set; }
        public string TCNumber { get; set; }
        public DateTime IssueDate { get; set; }
        public string ReasonForLeaving { get; set; }
    }

    // 6. Class Wise Details
    public class ClassWiseStudentDto
    {
        public string ClassName { get; set; }
        public string SectionName { get; set; }
        public int BoysCount { get; set; }
        public int GirlsCount { get; set; }
        public int TotalCount { get; set; }
        public List<AdmissionRegisterDto> Students { get; set; }
    }

    // 7. Total Strength Report
    public class StrengthReportDto
    {
        public string ClassName { get; set; }
        public string SectionName { get; set; }
        public int Boys { get; set; }
        public int Girls { get; set; }
        public int Total { get; set; }
    }

    // 8. Class Teacher Report
    public class ClassTeacherReportDto
    {
        public string ClassName { get; set; }
        public string SectionName { get; set; }
        public string TeacherName { get; set; }
        public int StudentCount { get; set; }
    }

    // 9-12. Attendance Reports
    public class AttendanceParamsDto : ReportFilterRequest { }
    
    public class StudentAttendanceReportDto
    {
        public Guid StudentId { get; set; }
        public string StudentName { get; set; }
        public string AdmissionNo { get; set; }
        public int TotalWorkingDays { get; set; }
        public int PresentDays { get; set; }
        public int AbsentDays { get; set; }
        public double AttendancePercentage { get; set; }
    }

    public class DailyAttendanceDto
    {
        public DateTime Date { get; set; }
        public string ClassName { get; set; }
        public string SectionName { get; set; }
        public int TotalStudents { get; set; }
        public int PresentCount { get; set; }
        public int AbsentCount { get; set; }
        public List<string> Absentees { get; set; } // Names of absent students
    }

    // 13. Birthday Report
    public class BirthdayReportDto
    {
        public string StudentName { get; set; }
        public string ClassName { get; set; }
        public string SectionName { get; set; }
        public DateTime DOB { get; set; }
        public string PhotoUrl { get; set; }
    }

    // 14. Admission Cancel Report (Status = Rejected/Cancelled)
    // Reusing AdmissionRegisterDto with Status field if needed, or separate DTO.

    // 15. Month End Report (Summary)
    public class MonthEndReportDto
    {
        public string Metric { get; set; } // e.g. "New Admissions", "TC Issued", "Fees Collected"
        public int Count { get; set; }
        public decimal Value { get; set; } // For Fees
    }
    public class StudentStrengthDto
    {
        public int AcademicYearId { get; set; }
        public string AcademicYear { get; set; }
        public int ClassId { get; set; }
        public string ClassName { get; set; }
        public int? SectionId { get; set; }
        public string SectionName { get; set; }
        public int BoysCount { get; set; }
        public int GirlsCount { get; set; }
        public int TotalStudents { get; set; }
    }

    public class StudentDetailedReportDto
    {
        public Guid StudentId { get; set; }
        public string AdmissionNo { get; set; }
        public string StudentName { get; set; }
        public string Gender { get; set; }
        public DateTime DOB { get; set; }
        public string ClassName { get; set; }
        public string SectionName { get; set; }
        public string ParentName { get; set; } // Father or Guardian
        public string Mobile { get; set; }
        public string AdmissionStatus { get; set; }
    }

    public class BonafideReportDto
    {
        public Guid BonafideCertificateId { get; set; }
        public string StudentName { get; set; }
        public string AdmissionNo { get; set; }
        public string ClassName { get; set; }
        public string SectionName { get; set; }
        public string CertificateNo { get; set; }
        public DateTime IssueDate { get; set; }
        public string Purpose { get; set; }
    }

    public class ConductReportDto
    {
        public Guid ConductCertificateId { get; set; }
        public string StudentName { get; set; }
        public string AdmissionNo { get; set; }
        public string ClassName { get; set; }
        public string SectionName { get; set; }
        public string ConductGrade { get; set; }
        public DateTime IssueDate { get; set; }
    }
}
