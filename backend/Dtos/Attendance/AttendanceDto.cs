using SmartClassroom.Api.Models;

namespace SmartClassroom.Api.Dtos.Attendance
{
    public class AttendanceDto
    {
        public Guid Id { get; set; }
        public Guid ClassId { get; set; }
        public Guid StudentId { get; set; }
        public string? StudentName { get; set; }
        public string? RollNumber { get; set; }
        public string? ClassName { get; set; }
        public DateTime Date { get; set; }
        public AttendanceStatus Status { get; set; }
        public string? Remarks { get; set; }
    }

    public class StudentWithAttendanceDto
    {
        public Guid StudentId { get; set; }
        public string StudentName { get; set; } = null!;
        public string RollNumber { get; set; } = null!;
        public AttendanceStatus? Status { get; set; }
        public string? Remarks { get; set; }
        public bool HasAttendance { get; set; }
    }
}
