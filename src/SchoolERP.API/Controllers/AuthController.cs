using Microsoft.AspNetCore.Identity;
using Microsoft.AspNetCore.Mvc;
using SchoolERP.Core.DTOs;
using SchoolERP.Core.Entities;
using SchoolERP.Core.Interfaces;
using System.Threading.Tasks;

namespace SchoolERP.API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class AuthController : ControllerBase
    {
        private readonly UserManager<ApplicationUser> _userManager;
        private readonly SignInManager<ApplicationUser> _signInManager;
        private readonly RoleManager<ApplicationRole> _roleManager;
        private readonly ITokenService _tokenService;
        private readonly SchoolERP.Infrastructure.Data.SchoolDbContext _context;

        public AuthController(UserManager<ApplicationUser> userManager, 
            SignInManager<ApplicationUser> signInManager, 
            RoleManager<ApplicationRole> roleManager,
            ITokenService tokenService,
            SchoolERP.Infrastructure.Data.SchoolDbContext context)
        {
            _userManager = userManager;
            _signInManager = signInManager;
            _roleManager = roleManager;
            _tokenService = tokenService;
            _context = context;
        }

        [HttpPost("register")]
        public async Task<ActionResult<UserDto>> Register(RegisterDto registerDto)
        {
            if (await _userManager.FindByNameAsync(registerDto.Username) != null) return BadRequest("Username is taken");

            var user = new ApplicationUser
            {
                UserName = registerDto.Username,
                Email = registerDto.Email,
                UserType = registerDto.UserType
            };

            var result = await _userManager.CreateAsync(user, registerDto.Password);

            if (!result.Succeeded) return BadRequest(result.Errors);

            // Role Management
            var roleName = registerDto.UserType.ToString();
            
            if (!await _roleManager.RoleExistsAsync(roleName))
            {
                await _roleManager.CreateAsync(new ApplicationRole { Name = roleName });
            }

            await _userManager.AddToRoleAsync(user, roleName);

            return new UserDto
            {
                Username = user.UserName,
                Token = _tokenService.CreateToken(user, new System.Collections.Generic.List<string> { user.UserType.ToString() }),
                UserType = user.UserType.ToString()
            };
        }

        [HttpPost("login")]
        public async Task<ActionResult<UserDto>> Login(LoginDto loginDto)
        {
            var user = await _userManager.FindByNameAsync(loginDto.Username);

            if (user == null) return Unauthorized("Invalid username");

            var result = await _signInManager.CheckPasswordSignInAsync(user, loginDto.Password, false);

            if (!result.Succeeded) return Unauthorized("Invalid password");

            // Check School Status
            if (user.SchoolId.HasValue)
            {
                var school = await _context.Schools.FindAsync(user.SchoolId.Value);
                if (school != null && !school.IsActive)
                {
                    return StatusCode(403, "Your school account has been deactivated. Please contact the Super Admin.");
                }
            }

            var roles = await _userManager.GetRolesAsync(user);

            // Fetch School Name and Modules
            string schoolName = "Future Wisdom"; // Default Platform Name
            var enabledModules = new System.Collections.Generic.List<string>();

            if (user.SchoolId.HasValue)
            {
                var school = await _context.Schools.FindAsync(user.SchoolId.Value);
                if (school != null) schoolName = school.SchoolName;

                // Load Modules
                enabledModules = await Microsoft.EntityFrameworkCore.EntityFrameworkQueryableExtensions.ToListAsync(
                    System.Linq.Queryable.Select(
                        System.Linq.Queryable.Where(
                            _context.SchoolModules, 
                            m => m.SchoolId == user.SchoolId.Value && m.IsEnabled
                        ), 
                        m => m.ModuleName
                    )
                );
            }
            else
            {
                // Super Admin has all modules enabled by default or specific set
                enabledModules.Add("All"); 
            }

            // Create response
            return new UserDto
            {
                Username = user.UserName,
                Token = _tokenService.CreateToken(user, roles),
                UserType = user.UserType.ToString(),
                SchoolName = schoolName,
                EnabledModules = enabledModules
            };
        }
    }
}
