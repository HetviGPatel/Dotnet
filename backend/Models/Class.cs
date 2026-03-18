using System.ComponentModel.DataAnnotations;

namespace SmartClassroom.Api.Models
{
    public class Class
    {
        public Guid Id { get; set; }

        [Required]
        public string ClassName { get; set; } = null!;

        [Required]
        public Guid TeacherId { get; set; }
        public string? Section { get; set; }
        public string? Subject { get; set; }
        
        // Schedule Information
        public DateTime? StartDate { get; set; }
        public DateTime? EndDate { get; set; }
        public TimeOnly? StartTime { get; set; }
        public TimeOnly? EndTime { get; set; }
        public string? DaysOfWeek { get; set; } // e.g., "Monday,Wednesday,Friday"
        public string? Room { get; set; }
        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

        // Navigation
        public User? Teacher { get; set; }
        public ICollection<Student>? Students { get; set; }
        public ICollection<Assignment>? Assignments { get; set; }
        public ICollection<Announcement>? Announcements { get; set; }
        public ICollection<Attendance>? Attendances { get; set; }
    }
}
