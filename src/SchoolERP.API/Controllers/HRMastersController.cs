using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using SchoolERP.Core.Entities;
using SchoolERP.Infrastructure.Data;
using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;

namespace SchoolERP.API.Controllers
{
    [Route("api/hrms-masters")]
    [ApiController]
    [Authorize]
    public class HRMastersController : ControllerBase
    {
        private readonly SchoolDbContext _context;

        public HRMastersController(SchoolDbContext context)
        {
            _context = context;
        }

        private Guid GetSchoolId()
        {
            var claim = User.FindFirst("SchoolId")?.Value;
            if (string.IsNullOrEmpty(claim) || !Guid.TryParse(claim, out var schoolId))
                throw new UnauthorizedAccessException("SchoolId not found in token");
            // Defaulting for dev if needed, but strictly enforcing in production
            return schoolId;
        }

        // =======================
        // DEPARTMENTS
        // =======================
        [HttpGet("departments")]
        public async Task<IActionResult> GetDepartments()
        {
            var schoolId = GetSchoolId();
            var list = await _context.MasterDepartments
                .Where(x => x.SchoolId == schoolId && x.IsActive)
                .ToListAsync();
            return Ok(list);
        }

        [HttpPost("departments")]
        public async Task<IActionResult> CreateDepartment([FromBody] MasterDepartment model)
        {
            model.SchoolId = GetSchoolId();
            model.CreatedOn = DateTime.UtcNow;
            _context.MasterDepartments.Add(model);
            await _context.SaveChangesAsync();
            return Ok(model);
        }

        [HttpPut("departments/{id}")]
        public async Task<IActionResult> UpdateDepartment(int id, [FromBody] MasterDepartment model)
        {
            var schoolId = GetSchoolId();
            var existing = await _context.MasterDepartments
                .FirstOrDefaultAsync(x => x.Id == id && x.SchoolId == schoolId);
            if (existing == null) return NotFound();

            existing.DepartmentName = model.DepartmentName;
            existing.IsActive = model.IsActive;
            existing.UpdatedOn = DateTime.UtcNow;
            
            await _context.SaveChangesAsync();
            return Ok(existing);
        }

        [HttpDelete("departments/{id}")]
        public async Task<IActionResult> DeleteDepartment(int id)
        {
            var schoolId = GetSchoolId();
            var existing = await _context.MasterDepartments
                .FirstOrDefaultAsync(x => x.Id == id && x.SchoolId == schoolId);
            if (existing == null) return NotFound();

            existing.IsActive = false;
            await _context.SaveChangesAsync();
            return Ok();
        }

        // =======================
        // DESIGNATIONS
        // =======================
        [HttpGet("designations")]
        public async Task<IActionResult> GetDesignations()
        {
            var schoolId = GetSchoolId();
            var list = await _context.MasterDesignations
                .Where(x => x.SchoolId == schoolId && x.IsActive)
                .ToListAsync();
            return Ok(list);
        }

        [HttpPost("designations")]
        public async Task<IActionResult> CreateDesignation([FromBody] MasterDesignation model)
        {
            model.SchoolId = GetSchoolId();
            model.CreatedOn = DateTime.UtcNow;
            _context.MasterDesignations.Add(model);
            await _context.SaveChangesAsync();
            return Ok(model);
        }

        [HttpPut("designations/{id}")]
        public async Task<IActionResult> UpdateDesignation(int id, [FromBody] MasterDesignation model)
        {
            var schoolId = GetSchoolId();
            var existing = await _context.MasterDesignations.FirstOrDefaultAsync(x => x.Id == id && x.SchoolId == schoolId);
            if (existing == null) return NotFound();

            existing.DesignationName = model.DesignationName;
            existing.DepartmentId = model.DepartmentId;
            existing.IsActive = model.IsActive;
            existing.UpdatedOn = DateTime.UtcNow;

            await _context.SaveChangesAsync();
            return Ok(existing);
        }
         
        [HttpDelete("designations/{id}")]
        public async Task<IActionResult> DeleteDesignation(int id)
        {
            var schoolId = GetSchoolId();
            var existing = await _context.MasterDesignations.FirstOrDefaultAsync(x => x.Id == id && x.SchoolId == schoolId);
            if (existing == null) return NotFound();
            existing.IsActive = false;
            await _context.SaveChangesAsync();
            return Ok();
        }

        // =======================
        // ROLES
        // =======================
        [HttpGet("roles")]
        public async Task<IActionResult> GetRoles()
        {
            var schoolId = GetSchoolId();
            var list = await _context.HRMasterRoles.Where(x => x.SchoolId == schoolId && x.IsActive).ToListAsync();
            return Ok(list);
        }

        [HttpPost("roles")]
        public async Task<IActionResult> CreateRole([FromBody] HRMasterRole model)
        {
            model.SchoolId = GetSchoolId();
            model.CreatedOn = DateTime.UtcNow;
            _context.HRMasterRoles.Add(model);
            await _context.SaveChangesAsync();
            return Ok(model);
        }
        
        [HttpPut("roles/{id}")]
        public async Task<IActionResult> UpdateRole(int id, [FromBody] HRMasterRole model)
        {
             var schoolId = GetSchoolId();
            var existing = await _context.HRMasterRoles.FirstOrDefaultAsync(x => x.Id == id && x.SchoolId == schoolId);
            if (existing == null) return NotFound();
            
            existing.RoleName = model.RoleName;
            existing.IsActive = model.IsActive;
            await _context.SaveChangesAsync();
            return Ok(existing);
        }

        [HttpDelete("roles/{id}")]
        public async Task<IActionResult> DeleteRole(int id)
        {
            var schoolId = GetSchoolId();
            var existing = await _context.HRMasterRoles.FirstOrDefaultAsync(x => x.Id == id && x.SchoolId == schoolId);
            if (existing == null) return NotFound();
            existing.IsActive = false;
            await _context.SaveChangesAsync();
            return Ok();
        }


        // =======================
        // GENDERS
        // =======================
        [HttpGet("genders")]
        public async Task<IActionResult> GetGenders()
        {
             var schoolId = GetSchoolId();
            var list = await _context.MasterGenders.Where(x => x.SchoolId == schoolId && x.IsActive).ToListAsync();
            return Ok(list);
        }

        [HttpPost("genders")]
        public async Task<IActionResult> CreateGender([FromBody] MasterGender model)
        {
            model.SchoolId = GetSchoolId();
            _context.MasterGenders.Add(model);
            await _context.SaveChangesAsync();
            return Ok(model);
        }
        
        [HttpDelete("genders/{id}")]
        public async Task<IActionResult> DeleteGender(int id)
        {
             var schoolId = GetSchoolId();
            var existing = await _context.MasterGenders.FirstOrDefaultAsync(x => x.Id == id && x.SchoolId == schoolId);
            if (existing == null) return NotFound();
            existing.IsActive = false;
            await _context.SaveChangesAsync();
            return Ok();
        }

        // =======================
        // QUALIFICATIONS
        // =======================
        [HttpGet("qualifications")]
        public async Task<IActionResult> GetQualifications()
        {
            var schoolId = GetSchoolId();
            var list = await _context.MasterQualifications.Where(x => x.SchoolId == schoolId && x.IsActive).ToListAsync();
            return Ok(list);
        }

        [HttpPost("qualifications")]
        public async Task<IActionResult> CreateQualification([FromBody] MasterQualification model)
        {
            model.SchoolId = GetSchoolId();
            _context.MasterQualifications.Add(model);
            await _context.SaveChangesAsync();
            return Ok(model);
        }

        [HttpDelete("qualifications/{id}")]
         public async Task<IActionResult> DeleteQualification(int id)
        {
            var schoolId = GetSchoolId();
            var existing = await _context.MasterQualifications.FirstOrDefaultAsync(x => x.Id == id && x.SchoolId == schoolId);
            if (existing == null) return NotFound();
            existing.IsActive = false;
            await _context.SaveChangesAsync();
            return Ok();
        }


        // =======================
        // EMPLOYMENT TYPES
        // =======================
        [HttpGet("employment-types")]
        public async Task<IActionResult> GetEmploymentTypes()
        {
             var schoolId = GetSchoolId();
            var list = await _context.MasterEmploymentTypes.Where(x => x.SchoolId == schoolId && x.IsActive).ToListAsync();
            return Ok(list);
        }

        [HttpPost("employment-types")]
        public async Task<IActionResult> CreateEmploymentType([FromBody] MasterEmploymentType model)
        {
            model.SchoolId = GetSchoolId();
            _context.MasterEmploymentTypes.Add(model);
            await _context.SaveChangesAsync();
            return Ok(model);
        }
        
         [HttpDelete("employment-types/{id}")]
         public async Task<IActionResult> DeleteEmploymentType(int id)
        {
            var schoolId = GetSchoolId();
             var existing = await _context.MasterEmploymentTypes.FirstOrDefaultAsync(x => x.Id == id && x.SchoolId == schoolId);
            if (existing == null) return NotFound();
            existing.IsActive = false;
            await _context.SaveChangesAsync();
            return Ok();
        }

        // =======================
        // LEAVE TYPES
        // =======================
        [HttpGet("leave-types")]
        public async Task<IActionResult> GetLeaveTypes()
        {
             var schoolId = GetSchoolId();
            var list = await _context.MasterLeaveTypes.Where(x => x.SchoolId == schoolId && x.IsActive).ToListAsync();
            return Ok(list);
        }

        [HttpPost("leave-types")]
        public async Task<IActionResult> CreateLeaveType([FromBody] MasterLeaveType model)
        {
            model.SchoolId = GetSchoolId();
            _context.MasterLeaveTypes.Add(model);
            await _context.SaveChangesAsync();
            return Ok(model);
        }

        [HttpDelete("leave-types/{id}")]
         public async Task<IActionResult> DeleteLeaveType(int id)
        {
            var schoolId = GetSchoolId();
             var existing = await _context.MasterLeaveTypes.FirstOrDefaultAsync(x => x.Id == id && x.SchoolId == schoolId);
            if (existing == null) return NotFound();
            existing.IsActive = false;
            await _context.SaveChangesAsync();
            return Ok();
        }
    }
}
