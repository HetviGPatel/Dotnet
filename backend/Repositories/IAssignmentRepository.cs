using SmartClassroom.Api.Dtos.Assignment;
using SmartClassroom.Api.Models;

namespace SmartClassroom.Api.Repositories
{
    public interface IAssignmentRepository
    {
        Task<Assignment> CreateAsync(Assignment assignment);
        Task<bool> UpdateAsync(Assignment assignment);
        Task<bool> DeleteAsync(Guid id);
        Task<Assignment?> GetByIdAsync(Guid id);
        Task<IEnumerable<Assignment>> GetByClassAsync(Guid classId);

        Task<Submission> SubmitAsync(Submission submission);
        Task<IEnumerable<Submission>> GetSubmissionsByAssignmentAsync(Guid assignmentId);
        Task<IEnumerable<Submission>> GetSubmissionsByStudentAsync(Guid studentId);
        Task<bool> GradeAsync(Guid submissionId, int marksObtained, string? feedback);
    }
}
