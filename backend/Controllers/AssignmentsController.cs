using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using SmartClassroom.Api.Data;
using SmartClassroom.Api.Dtos.Assignment;
using SmartClassroom.Api.Models;
using SmartClassroom.Api.Repositories;

namespace SmartClassroom.Api.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize]
    public class AssignmentsController : ControllerBase
    {
        private readonly IAssignmentRepository _assignmentRepo;
        private readonly ApplicationDbContext _context;

        public AssignmentsController(IAssignmentRepository assignmentRepo, ApplicationDbContext context)
        {
            _assignmentRepo = assignmentRepo;
            _context = context;
        }

        private static AssignmentDto MapAssignment(Assignment a) => new AssignmentDto
        {
            Id = a.Id,
            ClassId = a.ClassId,
            Title = a.Title,
            Description = a.Description,
            DueDate = a.DueDate,
            MaxMarks = a.MaxMarks,
            AttachmentUrl = a.AttachmentUrl,
            CreatedAt = a.CreatedAt
        };

        private static SubmissionDto MapSubmission(Submission s) => new SubmissionDto
        {
            Id = s.Id,
            AssignmentId = s.AssignmentId,
            StudentId = s.StudentId,
            StudentName = s.Student?.User?.FullName,
            StudentRollNumber = s.Student?.RollNumber,
            AnswerText = s.AnswerText,
            AttachmentUrl = s.AttachmentUrl,
            SubmittedAt = s.SubmittedAt,
            IsLate = s.IsLate,
            MarksObtained = s.MarksObtained,
            Feedback = s.Feedback
        };

        [HttpPost]
        [Authorize(Roles = "Teacher")]
        public async Task<IActionResult> Create([FromBody] AssignmentCreateDto dto)
        {
            if (!ModelState.IsValid) return BadRequest(ModelState);

            // Validation: Due date must be today or in the future
            if (dto.DueDate.Date < DateTime.Today)
            {
                return BadRequest(new { message = "Due date cannot be in the past. Please select today or a future date." });
            }

            // Validation: Max marks must be positive
            if (dto.MaxMarks <= 0)
            {
                return BadRequest(new { message = "Maximum marks must be greater than zero." });
            }

            var assignment = new Assignment
            {
                ClassId = dto.ClassId,
                Title = dto.Title,
                Description = dto.Description,
                DueDate = dto.DueDate,
                MaxMarks = dto.MaxMarks,
                AttachmentUrl = dto.AttachmentUrl
            };

            var created = await _assignmentRepo.CreateAsync(assignment);
            return CreatedAtAction(nameof(GetById), new { id = created.Id }, MapAssignment(created));
        }

        [HttpGet("{id}")]
        public async Task<IActionResult> GetById(Guid id)
        {
            var assignment = await _assignmentRepo.GetByIdAsync(id);
            if (assignment == null) return NotFound();
            return Ok(MapAssignment(assignment));
        }

        [HttpGet("class/{classId}")]
        public async Task<IActionResult> GetByClass(Guid classId)
        {
            var list = await _assignmentRepo.GetByClassAsync(classId);
            return Ok(list.Select(MapAssignment));
        }

        [HttpPut("{id}")]
        [Authorize(Roles = "Teacher")]
        public async Task<IActionResult> Update(Guid id, [FromBody] AssignmentCreateDto dto)
        {
            var assignment = new Assignment
            {
                Id = id,
                ClassId = dto.ClassId,
                Title = dto.Title,
                Description = dto.Description,
                DueDate = dto.DueDate,
                MaxMarks = dto.MaxMarks,
                AttachmentUrl = dto.AttachmentUrl
            };

            var updated = await _assignmentRepo.UpdateAsync(assignment);
            if (!updated) return NotFound();
            return NoContent();
        }

        [HttpDelete("{id}")]
        [Authorize(Roles = "Teacher")]
        public async Task<IActionResult> Delete(Guid id)
        {
            var deleted = await _assignmentRepo.DeleteAsync(id);
            if (!deleted) return NotFound();
            return NoContent();
        }

        [HttpPost("submit")]
        [Authorize(Roles = "Student")]
        public async Task<IActionResult> Submit([FromBody] SubmissionCreateDto dto)
        {
            if (!ModelState.IsValid) return BadRequest(ModelState);

            try
            {
                Console.WriteLine($"📤 Submit called - Assignment ID: {dto.AssignmentId}, User ID: {dto.StudentId}");
                
                // First, get the assignment to find which class it belongs to
                var assignment = await _context.Assignments
                    .FirstOrDefaultAsync(a => a.Id == dto.AssignmentId);

                if (assignment == null)
                {
                    Console.WriteLine($"❌ Assignment not found: {dto.AssignmentId}");
                    return BadRequest(new { message = "Assignment not found." });
                }

                Console.WriteLine($"✅ Assignment found - Class ID: {assignment.ClassId}");

                // dto.StudentId is actually the User ID, we need to find the Student enrollment ID for THIS class
                var studentEnrollment = await _context.Students
                    .FirstOrDefaultAsync(s => s.UserId == dto.StudentId && s.ClassId == assignment.ClassId);

                if (studentEnrollment == null)
                {
                    Console.WriteLine($"❌ Student enrollment not found for User ID: {dto.StudentId}, Class ID: {assignment.ClassId}");
                    return BadRequest(new { message = "Student enrollment not found. You must be enrolled in this class to submit assignments." });
                }

                Console.WriteLine($"✅ Student enrollment found - Enrollment ID: {studentEnrollment.Id}");

                // Check if submission is late
                var submittedAt = DateTime.UtcNow;
                var isLate = submittedAt > assignment.DueDate;

                var submission = new Submission
                {
                    AssignmentId = dto.AssignmentId,
                    StudentId = studentEnrollment.Id, // Use the correct Student enrollment ID for this class
                    AnswerText = dto.AnswerText,
                    AttachmentUrl = dto.AttachmentUrl,
                    SubmittedAt = submittedAt,
                    IsLate = isLate
                };

                var created = await _assignmentRepo.SubmitAsync(submission);
                Console.WriteLine($"✅ Submission created - ID: {created.Id}, Assignment ID: {created.AssignmentId}, Student ID: {created.StudentId}, IsLate: {created.IsLate}");
                
                var result = MapSubmission(created);
                Console.WriteLine($"📤 Returning submission DTO - Assignment ID: {result.AssignmentId}");
                
                return Ok(result);
            }
            catch (Exception ex)
            {
                Console.WriteLine($"❌ Error in Submit: {ex.Message}");
                Console.WriteLine($"Stack trace: {ex.StackTrace}");
                return StatusCode(500, new { message = "Failed to submit assignment", error = ex.Message });
            }
        }

        [HttpGet("{assignmentId}/submissions")]
        [Authorize(Roles = "Teacher")]
        public async Task<IActionResult> GetSubmissions(Guid assignmentId)
        {
            try
            {
                Console.WriteLine($"🔍 GetSubmissions called for assignment: {assignmentId}");
                var list = await _assignmentRepo.GetSubmissionsByAssignmentAsync(assignmentId);
                Console.WriteLine($"📊 Found {list.Count()} submissions");
                foreach (var sub in list)
                {
                    Console.WriteLine($"  - Submission ID: {sub.Id}, Student ID: {sub.StudentId}, IsLate: {sub.IsLate}");
                }
                var result = list.Select(MapSubmission).ToList();
                Console.WriteLine($"✅ Returning {result.Count} mapped submissions");
                return Ok(result);
            }
            catch (Exception ex)
            {
                Console.WriteLine($"❌ Error in GetSubmissions: {ex.Message}");
                return StatusCode(500, new { message = "Failed to get submissions", error = ex.Message });
            }
        }

        [HttpGet("student/{studentId}/submissions")]
        public async Task<IActionResult> GetStudentSubmissions(Guid studentId)
        {
            try
            {
                Console.WriteLine($"🔍 GetStudentSubmissions called with User ID: {studentId}");
                
                // studentId is actually the User ID, we need to find all Student enrollment IDs
                var studentEnrollments = await _context.Students
                    .Where(s => s.UserId == studentId)
                    .Select(s => s.Id)
                    .ToListAsync();

                Console.WriteLine($"📚 Found {studentEnrollments.Count} student enrollments");
                foreach (var enrollmentId in studentEnrollments)
                {
                    Console.WriteLine($"  - Enrollment ID: {enrollmentId}");
                }

                if (!studentEnrollments.Any())
                {
                    Console.WriteLine("⚠️ No enrollments found, returning empty list");
                    return Ok(new List<SubmissionDto>()); // Return empty list if not enrolled
                }

                // Get submissions for all enrollments
                var submissions = await _context.Submissions
                    .Include(s => s.Assignment)
                    .Include(s => s.Student)
                        .ThenInclude(st => st.User)
                    .Where(s => studentEnrollments.Contains(s.StudentId))
                    .ToListAsync();

                Console.WriteLine($"📝 Found {submissions.Count} submissions");
                foreach (var sub in submissions)
                {
                    Console.WriteLine($"  - Submission ID: {sub.Id}, Assignment ID: {sub.AssignmentId}, Student ID: {sub.StudentId}");
                }

                return Ok(submissions.Select(MapSubmission));
            }
            catch (Exception ex)
            {
                Console.WriteLine($"❌ Error in GetStudentSubmissions: {ex.Message}");
                return StatusCode(500, new { message = "Failed to get submissions", error = ex.Message });
            }
        }

        [HttpPost("grade")]
        [Authorize(Roles = "Teacher")]
        public async Task<IActionResult> Grade([FromBody] GradeDto dto)
        {
            if (!ModelState.IsValid) return BadRequest(ModelState);

            // Get the submission to find the assignment
            var submission = await _context.Submissions
                .Include(s => s.Assignment)
                .FirstOrDefaultAsync(s => s.Id == dto.SubmissionId);

            if (submission == null)
            {
                return NotFound(new { message = "Submission not found" });
            }

            // Validation: Marks obtained cannot be negative
            if (dto.MarksObtained < 0)
            {
                return BadRequest(new { message = "Marks obtained cannot be negative" });
            }

            // Validation: Marks obtained cannot exceed max marks
            if (dto.MarksObtained > submission.Assignment.MaxMarks)
            {
                return BadRequest(new { message = $"Marks obtained ({dto.MarksObtained}) cannot exceed maximum marks ({submission.Assignment.MaxMarks})" });
            }

            var success = await _assignmentRepo.GradeAsync(dto.SubmissionId, dto.MarksObtained, dto.Feedback);
            if (!success) return NotFound();
            return Ok(new { message = "Graded successfully" });
        }
    }
}
