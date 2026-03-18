using System.ComponentModel.DataAnnotations;

namespace SmartClassroom.Api.Dtos.Assignment
{
    public class AssignmentCreateDto
    {
        [Required]
        public Guid ClassId { get; set; }

        [Required]
        public string Title { get; set; } = null!;

        public string? Description { get; set; }
        public DateTime DueDate { get; set; }
        public int MaxMarks { get; set; }
        public string? AttachmentUrl { get; set; }
    }
}
