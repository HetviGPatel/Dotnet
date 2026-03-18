using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using SmartClassroom.Api.Data;
using SmartClassroom.Api.Models;
using System.ComponentModel.DataAnnotations;

namespace SmartClassroom.Api.Controllers 
{
    public class AddStudentByEmailDto
    {
        [Required] 
        [EmailAddress]
        public string Email { get; set; } = string.Empty;
        
        [Required] 
        public Guid ClassId { get; set; }
        
        [Required]
        public string RollNumber { get; set; } = string.Empty;
        
        public string? FullName { get; set; }
        public string? Department { get; set; }
    }

    [ApiController]
    [Route("api/[controller]")]
    [Authorize]
    public class UsersController : ControllerBase
    {
        private readonly ApplicationDbContext _context;

        public UsersController(ApplicationDbContext context)
        {
            _context = context;
        }

        [HttpGet("search")]
        [Authorize(Roles = "Teacher")]
        public async Task<IActionResult> SearchUsers([FromQuery] string? email = null, [FromQuery] string? name = null)
        {
            try
            {
                var query = _context.Users.Where(u => u.Role == UserRole.Student);

                if (!string.IsNullOrEmpty(email))
                {
                    var searchTerm = email.ToLower();
                    query = query.Where(u => 
                        u.Email.ToLower().Contains(searchTerm) || 
                        u.FullName.ToLower().Contains(searchTerm)
                    );
                }

                if (!string.IsNullOrEmpty(name) && name != email)
                {
                    query = query.Where(u => u.FullName.ToLower().Contains(name.ToLower()));
                }

                var users = await query
                    .Select(u => new
                    {
                        Id = u.Id,
                        FullName = u.FullName,
                        Email = u.Email,
                        Department = u.Department,
                        Role = u.Role.ToString()
                    })
                    .OrderBy(u => u.FullName)
                    .Take(10)
                    .ToListAsync();

                return Ok(users);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "Failed to search users", error = ex.Message });
            }
        }

        [HttpPost("add-student-by-email")]
        [Authorize(Roles = "Teacher")]
        public async Task<IActionResult> AddStudentByEmail([FromBody] AddStudentByEmailDto dto)
        {
            try
            {
                if (!ModelState.IsValid)
                    return BadRequest(ModelState);

                var existingUser = await _context.Users
                    .FirstOrDefaultAsync(u => u.Email.ToLower() == dto.Email.ToLower());

                if (existingUser == null)
                {
                    return BadRequest(new { message = "No student account found with this email. Student must register first before being added to a class." });
                }

                if (existingUser.Role != UserRole.Student)
                {
                    return BadRequest(new { message = "User exists but is not a student" });
                }

                User studentUser = existingUser;

                var existingEnrollment = await _context.Students
                    .FirstOrDefaultAsync(s => s.UserId == studentUser.Id && s.ClassId == dto.ClassId);

                if (existingEnrollment != null)
                {
                    return BadRequest(new { message = "Student is already enrolled in this class" });
                }

                var existingRollNumber = await _context.Students
                    .FirstOrDefaultAsync(s => s.ClassId == dto.ClassId && s.RollNumber == dto.RollNumber);

                if (existingRollNumber != null)
                {
                    return BadRequest(new { message = $"Roll number '{dto.RollNumber}' is already taken in this class" });
                }

                var classStudentCount = await _context.Students
                    .CountAsync(s => s.ClassId == dto.ClassId);

                var student = new Student
                {
                    Id = Guid.NewGuid(),
                    UserId = studentUser.Id,
                    ClassId = dto.ClassId,
                    RollNumber = dto.RollNumber,
                    EnrollmentNo = $"EN{DateTime.Now.Year}{classStudentCount + 1:D4}"
                };

                _context.Students.Add(student);
                await _context.SaveChangesAsync();

                return Ok(new 
                { 
                    message = "Student added to class successfully",
                    student = new
                    {
                        Id = student.Id,
                        UserId = studentUser.Id,
                        FullName = studentUser.FullName,
                        Email = studentUser.Email,
                        RollNumber = student.RollNumber,
                        EnrollmentNo = student.EnrollmentNo,
                        Department = studentUser.Department
                    }
                });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "Failed to add student", error = ex.Message });
            }
        }

        [HttpPost("upload-students-excel")]
        [Authorize(Roles = "Teacher")]
        public async Task<IActionResult> UploadStudentsExcel([FromForm] IFormFile file, [FromForm] Guid classId)
        {
            try
            {
                if (file == null || file.Length == 0)
                    return BadRequest(new { message = "No file uploaded" });

                var fileName = file.FileName.ToLower();
                var isExcel = fileName.EndsWith(".xlsx") || fileName.EndsWith(".xls");
                var isCsv = fileName.EndsWith(".csv");

                if (!isExcel && !isCsv)
                    return BadRequest(new { message = "Only Excel (.xlsx, .xls) or CSV (.csv) files are allowed" });

                var results = new List<object>();
                var errors = new List<string>();

                using (var stream = new MemoryStream())
                {
                    await file.CopyToAsync(stream);
                    stream.Position = 0;

                    if (isCsv)
                    {
                        using (var reader = new StreamReader(stream))
                        {
                            var headerLine = await reader.ReadLineAsync();
                            int row = 2;

                            while (!reader.EndOfStream)
                            {
                                var line = await reader.ReadLineAsync();
                                if (string.IsNullOrWhiteSpace(line)) continue;

                                // Split by comma and remove quotes
                                var values = line.Split(',')
                                    .Select(v => v.Trim().Trim('"').Trim())
                                    .ToArray();
                                
                                try
                                {
                                    var email = values.Length > 0 ? values[0] : "";
                                    var rollNumber = values.Length > 1 ? values[1] : "";

                                    if (string.IsNullOrEmpty(email) || string.IsNullOrEmpty(rollNumber))
                                    {
                                        errors.Add($"Row {row}: Email and Roll Number are required");
                                        row++;
                                        continue;
                                    }

                                    var result = await ProcessStudentEnrollment(email, rollNumber, classId, row);
                                    if (result.success)
                                    {
                                        results.Add(result.data);
                                    }
                                    else
                                    {
                                        errors.Add(result.error);
                                    }
                                }
                                catch (Exception ex)
                                {
                                    errors.Add($"Row {row}: {ex.Message}");
                                }
                                row++;
                            }
                        }
                    }
                    else
                    {
                        using (var package = new OfficeOpenXml.ExcelPackage(stream))
                        {
                            var worksheet = package.Workbook.Worksheets[0];
                            var rowCount = worksheet.Dimension?.Rows ?? 0;

                            for (int row = 2; row <= rowCount; row++)
                            {
                                try
                                {
                                    var email = worksheet.Cells[row, 1].Value?.ToString()?.Trim();
                                    var rollNumber = worksheet.Cells[row, 2].Value?.ToString()?.Trim();

                                    if (string.IsNullOrEmpty(email) || string.IsNullOrEmpty(rollNumber))
                                    {
                                        errors.Add($"Row {row}: Email and Roll Number are required");
                                        continue;
                                    }

                                    var result = await ProcessStudentEnrollment(email, rollNumber, classId, row);
                                    if (result.success)
                                    {
                                        results.Add(result.data);
                                    }
                                    else
                                    {
                                        errors.Add(result.error);
                                    }
                                }
                                catch (Exception ex)
                                {
                                    errors.Add($"Row {row}: {ex.Message}");
                                }
                            }
                        }
                    }
                }

                return Ok(new
                {
                    message = $"Processed {results.Count + errors.Count} rows",
                    successCount = results.Count,
                    errorCount = errors.Count,
                    results = results,
                    errors = errors
                });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "Failed to process file", error = ex.Message });
            }
        }

        private async Task<(bool success, object data, string error)> ProcessStudentEnrollment(string email, string rollNumber, Guid classId, int row)
        {
            try
            {
                Console.WriteLine($"🔍 Processing: Email='{email}', RollNumber='{rollNumber}', Row={row}");
                
                var existingUser = await _context.Users
                    .FirstOrDefaultAsync(u => u.Email.ToLower() == email.ToLower());

                Console.WriteLine($"📧 User lookup result: {(existingUser != null ? $"Found {existingUser.Email}" : "Not found")}");

                if (existingUser == null)
                {
                    // List all users for debugging
                    var allUsers = await _context.Users.Select(u => u.Email).ToListAsync();
                    Console.WriteLine($"📋 All registered users: {string.Join(", ", allUsers)}");
                    return (false, null, $"Row {row}: No student account found for {email}");
                }

                if (existingUser.Role != UserRole.Student)
                {
                    return (false, null, $"Row {row}: {email} is not a student account");
                }

                var existingEnrollment = await _context.Students
                    .FirstOrDefaultAsync(s => s.UserId == existingUser.Id && s.ClassId == classId);

                if (existingEnrollment != null)
                {
                    return (false, null, $"Row {row}: {email} is already enrolled in this class");
                }

                var existingRollNumber = await _context.Students
                    .FirstOrDefaultAsync(s => s.ClassId == classId && s.RollNumber == rollNumber);

                if (existingRollNumber != null)
                {
                    return (false, null, $"Row {row}: Roll number {rollNumber} is already taken");
                }

                var classStudentCount = await _context.Students
                    .CountAsync(s => s.ClassId == classId);

                var student = new Student
                {
                    Id = Guid.NewGuid(),
                    UserId = existingUser.Id,
                    ClassId = classId,
                    RollNumber = rollNumber,
                    EnrollmentNo = $"EN{DateTime.Now.Year}{classStudentCount + 1:D4}"
                };

                _context.Students.Add(student);
                await _context.SaveChangesAsync();

                var data = new
                {
                    row = row,
                    email = email,
                    rollNumber = rollNumber,
                    fullName = existingUser.FullName,
                    status = "Success"
                };

                return (true, data, null);
            }
            catch (Exception ex)
            {
                return (false, null, $"Row {row}: {ex.Message}");
            }
        }

        private string ExtractNameFromEmail(string email)
        {
            var localPart = email.Split('@')[0];
            var parts = localPart.Split('.', '_', '-');
            return string.Join(" ", parts.Select(p => 
                char.ToUpper(p[0]) + p.Substring(1).ToLower()));
        }
    }
}
