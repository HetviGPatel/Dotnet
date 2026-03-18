using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using SmartClassroom.Api.Dtos.Class;
using SmartClassroom.Api.Models;
using SmartClassroom.Api.Repositories;

namespace SmartClassroom.Api.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize]
    public class ClassesController : ControllerBase
    {
        private readonly IClassRepository _classRepo;

        public ClassesController(IClassRepository classRepo)
        {
            _classRepo = classRepo;
        }

        private static ClassDto MapToDto(Class c) => new ClassDto
        {
            Id = c.Id,
            ClassName = c.ClassName,
            TeacherId = c.TeacherId,
            TeacherName = c.Teacher?.FullName,
            Section = c.Section,
            Subject = c.Subject,
            StudentCount = c.Students?.Count ?? 0,
            StartDate = c.StartDate?.ToString("yyyy-MM-dd"),
            EndDate = c.EndDate?.ToString("yyyy-MM-dd"),
            StartTime = c.StartTime?.ToString("HH:mm"),
            EndTime = c.EndTime?.ToString("HH:mm"),
            DaysOfWeek = c.DaysOfWeek,
            Room = c.Room,
            CreatedAt = c.CreatedAt.ToString("yyyy-MM-ddTHH:mm:ss.fffZ")
        };

        [HttpGet]
        public async Task<IActionResult> GetAll()
        {
            var classes = await _classRepo.GetAllAsync();
            return Ok(classes.Select(MapToDto));
        }

        /// <summary>Get all classes taught by a specific teacher.</summary>
        [HttpGet("teacher/{teacherId}")]
        [Authorize(Roles = "Teacher")]
        public async Task<IActionResult> GetByTeacher(Guid teacherId)
        {
            var classes = await _classRepo.GetByTeacherAsync(teacherId);
            return Ok(classes.Select(MapToDto));
        }

        /// <summary>Get all classes a student (by userId) is enrolled in.</summary>
        [HttpGet("student-user/{userId}")]
        [Authorize(Roles = "Student")]
        public async Task<IActionResult> GetByStudentUser(Guid userId)
        {
            var classes = await _classRepo.GetByStudentUserAsync(userId);
            return Ok(classes.Select(MapToDto));
        }

        [HttpGet("{id}")]
        public async Task<IActionResult> GetById(Guid id)
        {
            var cls = await _classRepo.GetByIdAsync(id);
            if (cls == null) return NotFound();
            return Ok(MapToDto(cls));
        }

        [HttpPost]
        [Authorize(Roles = "Teacher")]
        public async Task<IActionResult> Create([FromBody] ClassCreateDto dto)
        {
            if (!ModelState.IsValid) return BadRequest(ModelState);

            try
            {
                // Parse dates and times
                DateTime? startDate = string.IsNullOrEmpty(dto.StartDate) ? null : DateTime.Parse(dto.StartDate);
                DateTime? endDate = string.IsNullOrEmpty(dto.EndDate) ? null : DateTime.Parse(dto.EndDate);
                TimeOnly? startTime = string.IsNullOrEmpty(dto.StartTime) ? null : TimeOnly.Parse(dto.StartTime);
                TimeOnly? endTime = string.IsNullOrEmpty(dto.EndTime) ? null : TimeOnly.Parse(dto.EndTime);

                // Validation: Class date cannot be in the past
                if (startDate.HasValue && startDate.Value.Date < DateTime.Today)
                {
                    return BadRequest(new { message = "Class date cannot be in the past. Please select today or a future date." });
                }

                // Validation: Start date must be before or equal to end date
                if (startDate.HasValue && endDate.HasValue && startDate.Value > endDate.Value)
                {
                    return BadRequest(new { message = "Start date must be before or equal to end date" });
                }

                // Validation: Start time must be before end time
                if (startTime.HasValue && endTime.HasValue && startTime.Value >= endTime.Value)
                {
                    return BadRequest(new { message = "Start time must be before end time" });
                }

                // Validation: If one time is provided, both should be provided
                if ((startTime.HasValue && !endTime.HasValue) || (!startTime.HasValue && endTime.HasValue))
                {
                    return BadRequest(new { message = "Both start time and end time must be provided" });
                }

                // Validation: Check for duplicate class (all fields match)
                var existingClasses = await _classRepo.GetByTeacherAsync(dto.TeacherId);
                var duplicate = existingClasses.FirstOrDefault(c => 
                    c.ClassName.Trim().ToLower() == dto.ClassName.Trim().ToLower() && 
                    (c.Section?.Trim().ToLower() ?? "") == (dto.Section?.Trim().ToLower() ?? "") &&
                    (c.Subject?.Trim().ToLower() ?? "") == (dto.Subject?.Trim().ToLower() ?? "") &&
                    c.StartTime == startTime &&
                    c.EndTime == endTime &&
                    (c.DaysOfWeek?.Trim().ToLower() ?? "") == (dto.DaysOfWeek?.Trim().ToLower() ?? "") &&
                    (c.Room?.Trim().ToLower() ?? "") == (dto.Room?.Trim().ToLower() ?? ""));
                
                if (duplicate != null)
                {
                    return BadRequest(new { message = "A class with identical details already exists. Please modify at least one field." });
                }

                var cls = new Class
                {
                    ClassName = dto.ClassName,
                    TeacherId = dto.TeacherId,
                    Section = dto.Section,
                    Subject = dto.Subject,
                    StartDate = startDate,
                    EndDate = endDate,
                    StartTime = startTime,
                    EndTime = endTime,
                    DaysOfWeek = dto.DaysOfWeek,
                    Room = dto.Room
                };

                var created = await _classRepo.CreateAsync(cls);
                var full = await _classRepo.GetByIdAsync(created.Id);
                return CreatedAtAction(nameof(GetById), new { id = created.Id }, MapToDto(full!));
            }
            catch (FormatException ex)
            {
                return BadRequest(new { message = "Invalid date or time format. Please use yyyy-MM-dd for dates and HH:mm for times.", error = ex.Message });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "Failed to create class", error = ex.Message });
            }
        }

        [HttpPut("{id}")]
        [Authorize(Roles = "Teacher")]
        public async Task<IActionResult> Update(Guid id, [FromBody] ClassUpdateDto dto)
        {
            if (!ModelState.IsValid) return BadRequest(ModelState);

            try
            {
                // Parse dates and times
                DateTime? startDate = string.IsNullOrEmpty(dto.StartDate) ? null : DateTime.Parse(dto.StartDate);
                DateTime? endDate = string.IsNullOrEmpty(dto.EndDate) ? null : DateTime.Parse(dto.EndDate);
                TimeOnly? startTime = string.IsNullOrEmpty(dto.StartTime) ? null : TimeOnly.Parse(dto.StartTime);
                TimeOnly? endTime = string.IsNullOrEmpty(dto.EndTime) ? null : TimeOnly.Parse(dto.EndTime);

                // Validation: Start date must be before or equal to end date
                if (startDate.HasValue && endDate.HasValue && startDate.Value > endDate.Value)
                {
                    return BadRequest(new { message = "Start date must be before or equal to end date" });
                }

                // Validation: Start time must be before end time
                if (startTime.HasValue && endTime.HasValue && startTime.Value >= endTime.Value)
                {
                    return BadRequest(new { message = "Start time must be before end time" });
                }

                // Validation: If one time is provided, both should be provided
                if ((startTime.HasValue && !endTime.HasValue) || (!startTime.HasValue && endTime.HasValue))
                {
                    return BadRequest(new { message = "Both start time and end time must be provided" });
                }

                var cls = new Class
                {
                    Id = id,
                    ClassName = dto.ClassName,
                    Section = dto.Section,
                    Subject = dto.Subject,
                    StartDate = startDate,
                    EndDate = endDate,
                    StartTime = startTime,
                    EndTime = endTime,
                    DaysOfWeek = dto.DaysOfWeek,
                    Room = dto.Room
                };

                var updated = await _classRepo.UpdateAsync(cls);
                if (!updated) return NotFound();
                return NoContent();
            }
            catch (FormatException ex)
            {
                return BadRequest(new { message = "Invalid date or time format. Please use yyyy-MM-dd for dates and HH:mm for times.", error = ex.Message });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "Failed to update class", error = ex.Message });
            }
        }

        [HttpDelete("{id}")]
        [Authorize(Roles = "Teacher")]
        public async Task<IActionResult> Delete(Guid id)
        {
            var deleted = await _classRepo.DeleteAsync(id);
            if (!deleted) return NotFound();
            return NoContent();
        }

        /// <summary>Enroll a student (by userId) into a class.</summary>
        [HttpPost("{classId}/students/{userId}")]
        [Authorize(Roles = "Teacher")]
        public async Task<IActionResult> AddStudent(Guid classId, Guid userId)
        {
            var added = await _classRepo.AddStudentAsync(classId, userId);
            if (!added) return BadRequest(new { message = "Student already enrolled or user not found" });
            return Ok(new { message = "Student enrolled successfully" });
        }

        /// <summary>Remove a student (by userId) from a class.</summary>
        [HttpDelete("{classId}/students/{userId}")]
        [Authorize(Roles = "Teacher")]
        public async Task<IActionResult> RemoveStudent(Guid classId, Guid userId)
        {
            var removed = await _classRepo.RemoveStudentAsync(classId, userId);
            if (!removed) return NotFound();
            return NoContent();
        }

        /// <summary>Get all students enrolled in a class with their details.</summary>
        [HttpGet("{classId}/students")]
        [Authorize(Roles = "Teacher")]
        public async Task<IActionResult> GetClassStudents(Guid classId)
        {
            try
            {
                var students = await _classRepo.GetClassStudentsAsync(classId);
                return Ok(students);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "Failed to fetch class students", error = ex.Message });
            }
        }
    }
}
