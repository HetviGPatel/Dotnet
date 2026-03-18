namespace SmartClassroom.Api.Dtos.Assignment
{
    /// <summary>DTO returned for submission queries - includes student details for teacher view.</summary>
    public class SubmissionDto
    {
        public Guid Id { get; set; }
        public Guid AssignmentId { get; set; }
        public Guid StudentId { get; set; }
        public string? StudentName { get; set; }
        public string? StudentRollNumber { get; set; }
        public string? AnswerText { get; set; }
        public string? AttachmentUrl { get; set; }
        public DateTime SubmittedAt { get; set; }
        public bool IsLate { get; set; }
        public int? MarksObtained { get; set; }
        public string? Feedback { get; set; }
    }
}
