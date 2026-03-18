using System.ComponentModel.DataAnnotations;

namespace SmartClassroom.Api.Dtos.Class
{
    public class ClassCreateDto
    {
        [Required]
        public string ClassName { get; set; } = null!;

        [Required]
        public Guid TeacherId { get; set; }

        public string? Section { get; set; }
        public string? Subject { get; set; }
        
        // Schedule Information
        public string? StartDate { get; set; } // Will be parsed to DateTime in controller
        public string? EndDate { get; set; }   // Will be parsed to DateTime in controller
        public string? StartTime { get; set; } // Will be parsed to TimeOnly in controller
        public string? EndTime { get; set; }   // Will be parsed to TimeOnly in controller
        public string? DaysOfWeek { get; set; } // e.g., "Monday,Wednesday,Friday"
        public string? Room { get; set; }
    }
}
