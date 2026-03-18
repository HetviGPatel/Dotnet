using System.ComponentModel.DataAnnotations;

namespace SmartClassroom.Api.Dtos.Assignment
{
    public class GradeDto
    {
        [Required]
        public Guid SubmissionId { get; set; }

        [Range(0, int.MaxValue)]
        public int MarksObtained { get; set; }

        public string? Feedback { get; set; }
    }
}
