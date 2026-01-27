using System;
using System.Threading.Tasks;
using SchoolERP.Core.Entities;

namespace SchoolERP.Core.Interfaces
{
    public interface IAdmissionService
    {
        Task<StudentMaster> ApproveAdmissionAsync(Guid admissionId, Guid classId, Guid sectionId);
        Task<StudentAdmission> RejectAdmissionAsync(Guid admissionId, string reason);
        Task<string> GenerateAdmissionNumberAsync(Guid schoolId, Guid academicYearId);
    }
}
