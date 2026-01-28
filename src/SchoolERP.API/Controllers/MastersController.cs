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
    public class MastersController : ControllerBase
    {
        private readonly SchoolDbContext _context;

        public MastersController(SchoolDbContext context)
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

        // GET: api/Masters/categories
        [HttpGet("categories")]
        public async Task<IActionResult> GetCategories() 
        {
            var schoolId = GetSchoolId();
            return Ok(await _context.MasterCategories.Where(x => x.IsActive && x.SchoolId == schoolId).ToListAsync());
        }

        [HttpPost("categories")]
        public async Task<IActionResult> AddCategory([FromBody] MasterCategory model)
        {
            model.SchoolId = GetSchoolId();
            _context.MasterCategories.Add(model);
            await _context.SaveChangesAsync();
            return Ok(model);
        }

        [HttpPut("categories/{id}")]
        public async Task<IActionResult> UpdateCategory(int id, [FromBody] MasterCategory model)
        {
             var schoolId = GetSchoolId();
             var item = await _context.MasterCategories.FirstOrDefaultAsync(x => x.Id == id && x.SchoolId == schoolId);
             if (item == null) return NotFound();
             item.CategoryName = model.CategoryName;
             await _context.SaveChangesAsync();
             return Ok(item);
        }

        [HttpDelete("categories/{id}")]
        public async Task<IActionResult> DeleteCategory(int id)
        {
             var schoolId = GetSchoolId();
             var item = await _context.MasterCategories.FirstOrDefaultAsync(x => x.Id == id && x.SchoolId == schoolId);
             if (item == null) return NotFound();
             item.IsActive = false;
             await _context.SaveChangesAsync();
             return Ok();
        }

        // GET: api/Masters/religions
        [HttpGet("religions")]
        public async Task<IActionResult> GetReligions() 
        {
            var schoolId = GetSchoolId();
            return Ok(await _context.MasterReligions.Where(x => x.IsActive && x.SchoolId == schoolId).ToListAsync());
        }
        

        [HttpPost("religions")]
        public async Task<IActionResult> AddReligion([FromBody] MasterReligion model)
        {
            model.SchoolId = GetSchoolId();
            _context.MasterReligions.Add(model);
            await _context.SaveChangesAsync();
            return Ok(model);
        }

        [HttpPut("religions/{id}")]
        public async Task<IActionResult> UpdateReligion(int id, [FromBody] MasterReligion model)
        {
             var schoolId = GetSchoolId();
             var item = await _context.MasterReligions.FirstOrDefaultAsync(x => x.Id == id && x.SchoolId == schoolId);
             if (item == null) return NotFound();
             item.ReligionName = model.ReligionName;
             await _context.SaveChangesAsync();
             return Ok(item);
        }

        [HttpDelete("religions/{id}")]
        public async Task<IActionResult> DeleteReligion(int id)
        {
             var schoolId = GetSchoolId();
             var item = await _context.MasterReligions.FirstOrDefaultAsync(x => x.Id == id && x.SchoolId == schoolId);
             if (item == null) return NotFound();
             item.IsActive = false;
             await _context.SaveChangesAsync();
             return Ok();
        }


        // GET: api/Masters/castes
        [HttpGet("castes")]
        public async Task<IActionResult> GetCastes() 
        {
             var schoolId = GetSchoolId();
             return Ok(await _context.MasterCastes.Include(c => c.Category).Where(x => x.IsActive && x.SchoolId == schoolId).ToListAsync());
        }

        [HttpPost("castes")]
        public async Task<IActionResult> AddCaste([FromBody] MasterCaste model)
        {
            model.SchoolId = GetSchoolId();
            _context.MasterCastes.Add(model);
            await _context.SaveChangesAsync();
            return Ok(model);
        }

        [HttpPut("castes/{id}")]
        public async Task<IActionResult> UpdateCaste(int id, [FromBody] MasterCaste model)
        {
             var schoolId = GetSchoolId();
             var item = await _context.MasterCastes.FirstOrDefaultAsync(x => x.Id == id && x.SchoolId == schoolId);
             if (item == null) return NotFound();
             item.CasteName = model.CasteName;
             item.CategoryId = model.CategoryId;
             await _context.SaveChangesAsync();
             return Ok(item);
        }

        [HttpDelete("castes/{id}")]
        public async Task<IActionResult> DeleteCaste(int id)
        {
             var schoolId = GetSchoolId();
             var item = await _context.MasterCastes.FirstOrDefaultAsync(x => x.Id == id && x.SchoolId == schoolId);
             if (item == null) return NotFound();
             item.IsActive = false;
             await _context.SaveChangesAsync();
             return Ok();
        }
        
        // GET: api/Masters/caste-categories
        [HttpGet("caste-categories")]
        public async Task<IActionResult> GetCasteCategories() 
        {
             var schoolId = GetSchoolId();
             return Ok(await _context.CasteCategories.Where(x => x.SchoolId == schoolId).ToListAsync());
        }

        [HttpPost("caste-categories")]
        public async Task<IActionResult> AddCasteCategory([FromBody] CasteCategory model)
        {
            model.SchoolId = GetSchoolId();
            _context.CasteCategories.Add(model);
            await _context.SaveChangesAsync();
            return Ok(model);
        }

        [HttpPut("caste-categories/{id}")]
        public async Task<IActionResult> UpdateCasteCategory(int id, [FromBody] CasteCategory model)
        {
             var schoolId = GetSchoolId();
             var item = await _context.CasteCategories.FirstOrDefaultAsync(x => x.Id == id && x.SchoolId == schoolId);
             if (item == null) return NotFound();
             item.CategoryName = model.CategoryName;
             await _context.SaveChangesAsync();
             return Ok(item);
        }

        [HttpDelete("caste-categories/{id}")]
        public async Task<IActionResult> DeleteCasteCategory(int id)
        {
             var schoolId = GetSchoolId();
             var item = await _context.CasteCategories.FirstOrDefaultAsync(x => x.Id == id && x.SchoolId == schoolId);
             if (item == null) return NotFound();
             _context.CasteCategories.Remove(item); 
             await _context.SaveChangesAsync();
             return Ok();
        }


        // GET: api/Masters/documents
        [HttpGet("documents")]
        public async Task<IActionResult> GetDocuments() 
        {
             var schoolId = GetSchoolId();
             return Ok(await _context.MasterDocuments.Where(x => x.IsActive && x.SchoolId == schoolId).ToListAsync());
        }

        [HttpPost("documents")]
        public async Task<IActionResult> AddDocument([FromBody] MasterDocument model)
        {
            model.SchoolId = GetSchoolId();
            _context.MasterDocuments.Add(model);
            await _context.SaveChangesAsync();
            return Ok(model);
        }

        [HttpPut("documents/{id}")]
        public async Task<IActionResult> UpdateDocument(int id, [FromBody] MasterDocument model)
        {
             var schoolId = GetSchoolId();
             var item = await _context.MasterDocuments.FirstOrDefaultAsync(x => x.Id == id && x.SchoolId == schoolId);
             if (item == null) return NotFound();
             item.DocumentName = model.DocumentName;
             await _context.SaveChangesAsync();
             return Ok(item);
        }

        [HttpDelete("documents/{id}")]
        public async Task<IActionResult> DeleteDocument(int id)
        {
             var schoolId = GetSchoolId();
             var item = await _context.MasterDocuments.FirstOrDefaultAsync(x => x.Id == id && x.SchoolId == schoolId);
             if (item == null) return NotFound();
             item.IsActive = false;
             await _context.SaveChangesAsync();
             return Ok();
        }

        // GET: api/Masters/references
        [HttpGet("references")]
        public async Task<IActionResult> GetReferences() 
        {
             var schoolId = GetSchoolId();
             return Ok(await _context.MasterReferences.Where(x => x.IsActive && x.SchoolId == schoolId).ToListAsync());
        }
        
         [HttpPost("references")]
        public async Task<IActionResult> AddReference([FromBody] MasterReference model)
        {
            model.SchoolId = GetSchoolId();
            _context.MasterReferences.Add(model);
            await _context.SaveChangesAsync();
            return Ok(model);
        }

        [HttpPut("references/{id}")]
        public async Task<IActionResult> UpdateReference(int id, [FromBody] MasterReference model)
        {
             var schoolId = GetSchoolId();
             var item = await _context.MasterReferences.FirstOrDefaultAsync(x => x.Id == id && x.SchoolId == schoolId);
             if (item == null) return NotFound();
             item.ReferenceName = model.ReferenceName;
             await _context.SaveChangesAsync();
             return Ok(item);
        }

        [HttpDelete("references/{id}")]
        public async Task<IActionResult> DeleteReference(int id)
        {
             var schoolId = GetSchoolId();
             var item = await _context.MasterReferences.FirstOrDefaultAsync(x => x.Id == id && x.SchoolId == schoolId);
             if (item == null) return NotFound();
             item.IsActive = false;
             await _context.SaveChangesAsync();
             return Ok();
        }


        // GET: api/Masters/sources
        [HttpGet("sources")]
        public async Task<IActionResult> GetSources() 
        {
             var schoolId = GetSchoolId();
             return Ok(await _context.MasterSources.Where(x => x.IsActive && x.SchoolId == schoolId).ToListAsync());
        }
        
         [HttpPost("sources")]
        public async Task<IActionResult> AddSource([FromBody] MasterSource model)
        {
            model.SchoolId = GetSchoolId();
            _context.MasterSources.Add(model);
            await _context.SaveChangesAsync();
            return Ok(model);
        }

        [HttpPut("sources/{id}")]
        public async Task<IActionResult> UpdateSource(int id, [FromBody] MasterSource model)
        {
             var schoolId = GetSchoolId();
             var item = await _context.MasterSources.FirstOrDefaultAsync(x => x.Id == id && x.SchoolId == schoolId);
             if (item == null) return NotFound();
             item.SourceName = model.SourceName;
             await _context.SaveChangesAsync();
             return Ok(item);
        }

        [HttpDelete("sources/{id}")]
        public async Task<IActionResult> DeleteSource(int id)
        {
             var schoolId = GetSchoolId();
             var item = await _context.MasterSources.FirstOrDefaultAsync(x => x.Id == id && x.SchoolId == schoolId);
             if (item == null) return NotFound();
             item.IsActive = false;
             await _context.SaveChangesAsync();
             return Ok();
        }
        
        
        // GENERIC DELETE (Simplified for speed)
        [HttpDelete("{type}/{id}")]
        public async Task<IActionResult> DeleteMaster(string type, int id)
        {
             
             return BadRequest("Use specific delete endpoints");
        }
    }
}
