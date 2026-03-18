using Microsoft.AspNetCore.Mvc;
using SmartClassroom.Api.Dtos.Auth;
using SmartClassroom.Api.Models;
using SmartClassroom.Api.Repositories;
using SmartClassroom.Api.Services;

namespace SmartClassroom.Api.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class AuthController : ControllerBase
    {
        private readonly IAuthRepository _authRepository;
        private readonly ITokenService _tokenService;

        public AuthController(IAuthRepository authRepository, ITokenService tokenService)
        {
            _authRepository = authRepository;
            _tokenService = tokenService;
        }

        [HttpPost("register")]
        public async Task<IActionResult> Register([FromBody] RegisterDto dto)
        {
            if (!ModelState.IsValid)
                return BadRequest(ModelState);

            if (await _authRepository.UserExistsAsync(dto.Email))
                return BadRequest(new { message = "Email already in use" });

            var user = new User
            {
                FullName = dto.FullName,
                Email = dto.Email,
                Role = dto.Role,
                Department = dto.Department
            };

            var success = await _authRepository.RegisterAsync(user, dto.Password);
            if (!success)
                return BadRequest(new { message = "Unable to register user" });

            return Ok(new { message = "Registration successful" });
        }

        [HttpPost("login")]
        public async Task<IActionResult> Login([FromBody] LoginDto dto)
        {
            if (!ModelState.IsValid)
                return BadRequest(ModelState);

            var user = await _authRepository.LoginAsync(dto.Email, dto.Password);
            if (user == null)
                return Unauthorized(new { message = "Invalid credentials" });

            var token = _tokenService.CreateToken(user);
            return Ok(new AuthResponseDto
            {
                Token = token,
                Email = user.Email,
                FullName = user.FullName,
                Role = user.Role.ToString()
            });
        }
    }
}
