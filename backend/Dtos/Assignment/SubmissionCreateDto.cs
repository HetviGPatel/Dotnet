using System.ComponentModel.DataAnnotations;

namespace SmartClassroom.Api.Dtos.Assignment
{
    public class SubmissionCreateDto
    {
        [Required]
        public Guid AssignmentId { get; set; }

        [Required]
        public Guid StudentId { get; set; }

        public string? AnswerText { get; set; }
        public string? AttachmentUrl { get; set; }
    }
}
