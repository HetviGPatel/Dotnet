using System.ComponentModel.DataAnnotations;

namespace SmartClassroom.Api.Models
{
    public class Assignment
    {
        public Guid Id { get; set; }

        [Required]
        public Guid ClassId { get; set; }

        [Required]
        public string Title { get; set; } = null!;

        public string? Description { get; set; }
        public DateTime DueDate { get; set; }
        public int MaxMarks { get; set; }
        public string? AttachmentUrl { get; set; }
        public DateTime CreatedAt { get; set; }

        // Navigation
        public Class? Class { get; set; }
        public ICollection<Submission>? Submissions { get; set; }
    }
}
