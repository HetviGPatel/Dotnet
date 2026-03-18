using System.ComponentModel.DataAnnotations;
using SmartClassroom.Api.Models;

namespace SmartClassroom.Api.Dtos.Auth
{
    public class RegisterDto
    {
        [Required]
        public string FullName { get; set; } = null!;

        [Required]
        [EmailAddress]
        public string Email { get; set; } = null!;

        [Required]
        [MinLength(6)]
        public string Password { get; set; } = null!;

        [Required]
        public UserRole Role { get; set; }

        public string? Department { get; set; }
    }
}
