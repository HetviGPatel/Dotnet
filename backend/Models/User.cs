using System.ComponentModel.DataAnnotations;

namespace SmartClassroom.Api.Models
{
    public enum UserRole
    {
        Student,
        Teacher
    }

    public class User
    {
        public Guid Id { get; set; }
        [Required]
        public string FullName { get; set; } = null!;
        [Required]
        [EmailAddress]
        public string Email { get; set; } = null!;
        [Required]
        public string PasswordHash { get; set; } = null!;
        [Required]
        public UserRole Role { get; set; }
        public string? Department { get; set; }
        public DateTime CreatedAt { get; set; }

        // Navigation
        public ICollection<Class>? Classes { get; set; }
        public ICollection<Student>? StudentProfiles { get; set; }
    }
}
