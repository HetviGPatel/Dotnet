using System.ComponentModel.DataAnnotations;
using SmartClassroom.Api.Models;

namespace SmartClassroom.Api.Dtos.Attendance
{
    public class AttendanceMarkDto
    {
        [Required]
        public Guid ClassId { get; set; }

        [Required]
        public Guid StudentId { get; set; }

        public DateTime Date { get; set; }
        public AttendanceStatus Status { get; set; }
        public string? Remarks { get; set; }
    }
}
