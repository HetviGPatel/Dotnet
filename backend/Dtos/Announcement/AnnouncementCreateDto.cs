using System.ComponentModel.DataAnnotations;
using SmartClassroom.Api.Models;

namespace SmartClassroom.Api.Dtos.Announcement
{
    public class AnnouncementCreateDto
    {
        [Required]
        public Guid ClassId { get; set; }

        [Required]
        public string Title { get; set; } = null!;

        public string? Content { get; set; }
        public ImportanceLevel Importance { get; set; } = ImportanceLevel.Medium;
    }
}
