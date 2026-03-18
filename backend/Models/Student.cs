using System.ComponentModel.DataAnnotations;

namespace SmartClassroom.Api.Models
{
    public class Student
    {
        public Guid Id { get; set; }

        [Required]
        public Guid UserId { get; set; }

        [Required]
        public Guid ClassId { get; set; }

        [Required]
        public string RollNumber { get; set; } = null!;

        public string? EnrollmentNo { get; set; }

        // Navigation
        public User? User { get; set; }
        public Class? Class { get; set; }
        public ICollection<Submission>? Submissions { get; set; }
        public ICollection<Attendance>? Attendances { get; set; }
    }
}
