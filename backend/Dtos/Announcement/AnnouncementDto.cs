using SmartClassroom.Api.Models;

namespace SmartClassroom.Api.Dtos.Announcement
{
    public class AnnouncementDto
    {
        public Guid Id { get; set; }
        public Guid ClassId { get; set; }
        public string Title { get; set; } = null!;
        public string? Content { get; set; }
        public DateTime PostedAt { get; set; }
        public ImportanceLevel Importance { get; set; }
    }
}
