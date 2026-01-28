using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using SchoolERP.Core.Entities;
using SchoolERP.Infrastructure.Data;

namespace SchoolERP.API.Controllers
{
    [Route("api/[controller]")]
    [ApiController]
    [Authorize]
    public class StaffController : ControllerBase
    {
        private readonly SchoolDbContext _context;

        public StaffController(SchoolDbContext context)
        {
            _context = context;
        }

        [HttpGet]
        public async Task<IActionResult> GetAllStaff()
        {
            return Ok(await _context.StaffMasters.Where(x => x.IsActive).ToListAsync());
        }

        [HttpPost]
        public async Task<IActionResult> CreateStaff([FromBody] StaffMaster model)
        {
            if (await _context.StaffMasters.AnyAsync(x => x.StaffCode == model.StaffCode && x.IsActive))
                return BadRequest("Staff Code already exists");

            _context.StaffMasters.Add(model);
            await _context.SaveChangesAsync();
            return Ok(model);
        }
    }
}
