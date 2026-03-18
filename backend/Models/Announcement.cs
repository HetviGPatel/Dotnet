using System.ComponentModel.DataAnnotations;

namespace SmartClassroom.Api.Models
{
    public enum ImportanceLevel
    {
        Low,
        Medium,
        High
    }

    public class Announcement
    {
        public Guid Id { get; set; }

        [Required]
        public Guid ClassId { get; set; }

        [Required]
        public string Title { get; set; } = null!;

        public string? Content { get; set; }
        public DateTime PostedAt { get; set; }
        public ImportanceLevel Importance { get; set; }

        // Navigation
        public Class? Class { get; set; }
    }
}
