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
    public class SubjectController : ControllerBase
    {
        private readonly SchoolDbContext _context;

        public SubjectController(SchoolDbContext context)
        {
            _context = context;
        }

        [HttpGet]
        public async Task<IActionResult> GetAllSubjects()
        {
            return Ok(await _context.SubjectMasters.Where(x => x.IsActive).ToListAsync());
        }

        [HttpPost]
        public async Task<IActionResult> CreateSubject([FromBody] SubjectMaster model)
        {
            if (await _context.SubjectMasters.AnyAsync(x => x.SubjectName == model.SubjectName && x.IsActive))
                return BadRequest("Subject already exists");

            _context.SubjectMasters.Add(model);
            await _context.SaveChangesAsync();
            return Ok(model);
        }
    }
}
