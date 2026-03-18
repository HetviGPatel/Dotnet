using System.ComponentModel.DataAnnotations;

namespace SmartClassroom.Api.Models
{
    public enum AttendanceStatus
    {
        Present,
        Absent,
        Late
    }

    public class Attendance
    {
        public Guid Id { get; set; }

        [Required]
        public Guid ClassId { get; set; }

        [Required]
        public Guid StudentId { get; set; }

        public DateTime Date { get; set; }
        public AttendanceStatus Status { get; set; }
        public string? Remarks { get; set; }

        // Navigation
        public Class? Class { get; set; }
        public Student? Student { get; set; }
    }
}
