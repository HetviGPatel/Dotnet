using Microsoft.EntityFrameworkCore;
using SmartClassroom.Api.Data;
using SmartClassroom.Api.Models;

namespace SmartClassroom.Api.Repositories
{
    public class AssignmentRepository : IAssignmentRepository
    {
        private readonly ApplicationDbContext _context;

        public AssignmentRepository(ApplicationDbContext context)
        {
            _context = context;
        }

        public async Task<Assignment> CreateAsync(Assignment assignment)
        {
            assignment.Id = Guid.NewGuid();
            assignment.CreatedAt = DateTime.UtcNow;
            _context.Assignments.Add(assignment);
            await _context.SaveChangesAsync();
            return assignment;
        }

        public async Task<bool> DeleteAsync(Guid id)
        {
            var existing = await _context.Assignments.FindAsync(id);
            if (existing == null) return false;
            _context.Assignments.Remove(existing);
            await _context.SaveChangesAsync();
            return true;
        }

        public async Task<Assignment?> GetByIdAsync(Guid id)
        {
            return await _context.Assignments
                .Include(a => a.Class)
                .FirstOrDefaultAsync(a => a.Id == id);
        }

        public async Task<IEnumerable<Assignment>> GetByClassAsync(Guid classId)
        {
            return await _context.Assignments
                .Where(a => a.ClassId == classId)
                .ToListAsync();
        }

        public async Task<bool> UpdateAsync(Assignment assignment)
        {
            var existing = await _context.Assignments.FindAsync(assignment.Id);
            if (existing == null) return false;

            existing.Title = assignment.Title;
            existing.Description = assignment.Description;
            existing.DueDate = assignment.DueDate;
            existing.MaxMarks = assignment.MaxMarks;
            existing.AttachmentUrl = assignment.AttachmentUrl;

            await _context.SaveChangesAsync();
            return true;
        }

        public async Task<Submission> SubmitAsync(Submission submission)
        {
            var existing = await _context.Submissions
                .Include(s => s.Student)
                    .ThenInclude(st => st.User)
                .Include(s => s.Assignment)
                .FirstOrDefaultAsync(s => s.AssignmentId == submission.AssignmentId && s.StudentId == submission.StudentId);

            if (existing != null)
            {
                existing.AnswerText = submission.AnswerText;
                existing.AttachmentUrl = submission.AttachmentUrl;
                existing.SubmittedAt = DateTime.UtcNow;
                existing.IsLate = submission.IsLate; // Update IsLate field
                await _context.SaveChangesAsync();
                return existing;
            }

            submission.Id = Guid.NewGuid();
            submission.SubmittedAt = DateTime.UtcNow;
            _context.Submissions.Add(submission);
            await _context.SaveChangesAsync();
            
            // Reload with navigation properties
            var created = await _context.Submissions
                .Include(s => s.Student)
                    .ThenInclude(st => st.User)
                .Include(s => s.Assignment)
                .FirstOrDefaultAsync(s => s.Id == submission.Id);
            
            return created ?? submission;
        }

        public async Task<IEnumerable<Submission>> GetSubmissionsByAssignmentAsync(Guid assignmentId)
        {
            return await _context.Submissions
                .Include(s => s.Student)
                .ThenInclude(st => st.User)
                .Where(s => s.AssignmentId == assignmentId)
                .ToListAsync();
        }

        public async Task<IEnumerable<Submission>> GetSubmissionsByStudentAsync(Guid studentId)
        {
            return await _context.Submissions
                .Include(s => s.Assignment)
                .Where(s => s.StudentId == studentId)
                .ToListAsync();
        }

        public async Task<bool> GradeAsync(Guid submissionId, int marksObtained, string? feedback)
        {
            var existing = await _context.Submissions.FindAsync(submissionId);
            if (existing == null) return false;

            existing.MarksObtained = marksObtained;
            existing.Feedback = feedback;
            await _context.SaveChangesAsync();
            return true;
        }
    }
}
