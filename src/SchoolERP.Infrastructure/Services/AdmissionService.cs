using System;
using System.Threading.Tasks;
using Microsoft.EntityFrameworkCore;
using SchoolERP.Core.Entities;
using SchoolERP.Core.Enums;
using SchoolERP.Core.Interfaces;
using SchoolERP.Infrastructure.Data;
using System.Linq;

namespace SchoolERP.Infrastructure.Services
{
    public class AdmissionService : IAdmissionService
    {
        private readonly SchoolDbContext _context;

        public AdmissionService(SchoolDbContext context)
        {
            _context = context;
        }

        public async Task<StudentMaster> ApproveAdmissionAsync(Guid admissionId, Guid classId, Guid sectionId)
        {
            var admission = await _context.StudentAdmissions
                .FirstOrDefaultAsync(a => a.AdmissionId == admissionId);

            if (admission == null)
                throw new Exception("Admission not found.");

            if (admission.Status == AdmissionStatus.Approved)
                throw new Exception("Admission is already approved.");

            // 1. Verify Class & Section
            var classObj = await _context.ClassMasters.FindAsync(classId);
            var sectionObj = await _context.SectionMasters.FindAsync(sectionId);

            if (classObj == null || sectionObj == null)
                throw new Exception("Invalid Class or Section.");

            // Calculate current strength
            var currentStrength = await _context.StudentMasters.CountAsync(s => s.SectionId == sectionId && s.IsActive);
            if (currentStrength >= sectionObj.MaxStrength)
                throw new Exception($"Section {sectionObj.SectionName} is full (Max: {sectionObj.MaxStrength}).");

            // 2. Generate Admission Number
            var admissionNo = await GenerateAdmissionNumberAsync(admission.SchoolId, admission.AcademicYearId ?? Guid.Empty);

            // 3. Create Student Master
            var student = new StudentMaster
            {
                StudentId = Guid.NewGuid(),
                SchoolId = admission.SchoolId,
                AdmissionId = admission.AdmissionId,
                AdmissionNo = admissionNo,
                
                AcademicYearId = admission.AcademicYearId,
                AcademicYear = admission.AcademicYear,
                
                ClassId = classId,
                ClassName = classObj.ClassName,
                SectionId = sectionId,
                SectionName = sectionObj.SectionName,
                
                FirstName = admission.FirstName,
                LastName = admission.LastName,
                DateOfBirth = admission.DateOfBirth,
                Gender = admission.Gender,
                FatherName = admission.FatherName,
                MotherName = admission.MotherName,
                Mobile = admission.FatherMobile ?? admission.MotherMobile ?? "",
                Email = admission.PrimaryEmail ?? "",
                StudentPhotoUrl = admission.StudentPhotoUrl,
                
                EnrollmentDate = DateTime.UtcNow,
                IsActive = true
            };

            _context.StudentMasters.Add(student);

            // 4. Update Admission Status
            admission.Status = AdmissionStatus.Approved;
            admission.UpdatedAt = DateTime.UtcNow;

            await _context.SaveChangesAsync();
            return student;
        }

        public async Task<StudentAdmission> RejectAdmissionAsync(Guid admissionId, string reason)
        {
            var admission = await _context.StudentAdmissions.FindAsync(admissionId);
            if (admission == null) throw new Exception("Admission not found.");

            admission.Status = AdmissionStatus.Rejected;
            // storing reason could be an enhancement, for now status is enough
            admission.UpdatedAt = DateTime.UtcNow;
            
            await _context.SaveChangesAsync();
            return admission;
        }

        public async Task<string> GenerateAdmissionNumberAsync(Guid schoolId, Guid academicYearId)
        {
             // Simple sequence generation: S-{Year}-{Count}
             var count = await _context.StudentMasters.CountAsync(s => s.SchoolId == schoolId) + 1;
             var year = DateTime.Now.Year;
             return $"S-{year}-{count:D4}"; 
        }
    }
}
