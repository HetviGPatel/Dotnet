namespace SmartClassroom.Api.Dtos.Class
{
    /// <summary>DTO returned for class queries - includes teacher name and student count.</summary>
    public class ClassDto
    {
        public Guid Id { get; set; }
        public string ClassName { get; set; } = null!;
        public Guid TeacherId { get; set; }
        public string? TeacherName { get; set; }
        public string? Section { get; set; }
        public string? Subject { get; set; }
        public int StudentCount { get; set; }
        
        // Schedule Information - using strings for frontend compatibility
        public string? StartDate { get; set; }
        public string? EndDate { get; set; }
        public string? StartTime { get; set; }
        public string? EndTime { get; set; }
        public string? DaysOfWeek { get; set; }
        public string? Room { get; set; }
        public string CreatedAt { get; set; } = null!;
        
        // Computed Properties
        public string? Schedule => GetScheduleString();
        public string? NextClassDate => GetNextClassDate();
        
        private string? GetScheduleString()
        {
            if (!string.IsNullOrEmpty(StartTime) && !string.IsNullOrEmpty(EndTime) && !string.IsNullOrEmpty(DaysOfWeek))
            {
                return $"{DaysOfWeek} {StartTime}-{EndTime}";
            }
            return null;
        }
        
        private string? GetNextClassDate()
        {
            if (string.IsNullOrEmpty(DaysOfWeek) || string.IsNullOrEmpty(StartTime)) return null;
            
            var days = DaysOfWeek.Split(',').Select(d => d.Trim()).ToList();
            var today = DateTime.Today;
            
            for (int i = 0; i < 7; i++)
            {
                var checkDate = today.AddDays(i);
                if (days.Contains(checkDate.DayOfWeek.ToString()))
                {
                    return checkDate.ToString("MMM dd, yyyy");
                }
            }
            return null;
        }
    }
}
