namespace SmartClassroom.Api.Dtos.Attendance
{
    public class AttendanceSummaryDto
    {
        public Guid StudentId { get; set; }
        public string StudentName { get; set; } = null!;
        public int PresentCount { get; set; }
        public int AbsentCount { get; set; }
        public int LateCount { get; set; }
        public int TotalDays { get; set; }
    }
}
