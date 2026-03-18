using System.ComponentModel.DataAnnotations;

namespace SmartClassroom.Api.Models
{
    public class Submission
    {
        public Guid Id { get; set; }

        [Required]
        public Guid AssignmentId { get; set; }

        [Required]
        public Guid StudentId { get; set; }

        public string? AnswerText { get; set; }
        public string? AttachmentUrl { get; set; }
        public DateTime SubmittedAt { get; set; }
        public bool IsLate { get; set; } = false;
        public int? MarksObtained { get; set; }
        public string? Feedback { get; set; }

        // Navigation
        public Assignment? Assignment { get; set; }
        public Student? Student { get; set; }
    }
}
