using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using SmartClassroom.Api.Dtos.Attendance;
using SmartClassroom.Api.Models;
using SmartClassroom.Api.Repositories;
using OfficeOpenXml;

namespace SmartClassroom.Api.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize]
    public class AttendanceController : ControllerBase
    {
        private readonly IAttendanceRepository _attendanceRepository;
        private readonly IClassRepository _classRepository;

        public AttendanceController(IAttendanceRepository attendanceRepository, IClassRepository classRepository)
        {
            _attendanceRepository = attendanceRepository;
            _classRepository = classRepository;
        }

        [HttpPost("mark")]
        [Authorize(Roles = "Teacher")]
        public async Task<IActionResult> Mark([FromBody] AttendanceMarkDto dto)
        {
            if (!ModelState.IsValid)
                return BadRequest(ModelState);

            try
            {
                var attendance = new Attendance
                {
                    ClassId = dto.ClassId,
                    StudentId = dto.StudentId,
                    Date = dto.Date == default ? DateTime.UtcNow.Date : dto.Date.Date,
                    Status = dto.Status,
                    Remarks = dto.Remarks
                };

                var success = await _attendanceRepository.MarkAttendanceAsync(attendance);
                if (!success)
                    return BadRequest(new { message = "Failed to mark attendance" });

                return Ok(new { message = "Attendance marked successfully" });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "Internal server error", error = ex.Message });
            }
        }

        [HttpPost("mark-bulk")]
        [Authorize(Roles = "Teacher")]
        public async Task<IActionResult> MarkBulk([FromBody] List<AttendanceMarkDto> attendanceList)
        {
            if (!ModelState.IsValid)
                return BadRequest(ModelState);

            if (!attendanceList.Any())
                return BadRequest(new { message = "No attendance data provided" });

            try
            {
                var success = await _attendanceRepository.MarkBulkAttendanceAsync(attendanceList);
                if (!success)
                    return BadRequest(new { message = "Failed to mark bulk attendance" });

                return Ok(new { message = $"Bulk attendance marked successfully for {attendanceList.Count} students" });
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "Internal server error", error = ex.Message });
            }
        }

        [HttpGet("class/{classId}/date/{date}")]
        [Authorize(Roles = "Teacher")]
        public async Task<IActionResult> GetByClassDate(Guid classId, DateTime date)
        {
            try
            {
                var results = await _attendanceRepository.GetByClassAndDateAsync(classId, date);
                var dtos = results.Select(r => new AttendanceDto
                {
                    Id = r.Id,
                    ClassId = r.ClassId,
                    StudentId = r.StudentId,
                    StudentName = r.Student?.User?.FullName ?? "Unknown",
                    RollNumber = r.Student?.RollNumber ?? "N/A",
                    Date = r.Date,
                    Status = r.Status,
                    Remarks = r.Remarks
                });

                return Ok(dtos);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "Failed to fetch attendance", error = ex.Message });
            }
        }

        [HttpGet("class/{classId}/students-with-attendance/{date}")]
        [Authorize(Roles = "Teacher")]
        public async Task<IActionResult> GetStudentsWithAttendance(Guid classId, DateTime date)
        {
            try
            {
                var studentsWithAttendance = await _attendanceRepository.GetStudentsWithAttendanceAsync(classId, date);
                return Ok(studentsWithAttendance);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "Failed to fetch students with attendance", error = ex.Message });
            }
        }

        [HttpGet("student/{userId}/summary/{classId}")]
        [Authorize(Roles = "Student")]
        public async Task<IActionResult> GetSummary(Guid userId, Guid classId)
        {
            try
            {
                var summary = await _attendanceRepository.GetStudentSummaryAsync(userId, classId);
                return Ok(summary);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "Failed to fetch attendance summary", error = ex.Message });
            }
        }

        [HttpGet("student/{userId}")]
        [Authorize(Roles = "Student")]
        public async Task<IActionResult> GetForStudent(Guid userId)
        {
            try
            {
                var results = await _attendanceRepository.GetByStudentAsync(userId);
                var dtos = results.Select(r => new AttendanceDto
                {
                    Id = r.Id,
                    ClassId = r.ClassId,
                    StudentId = r.StudentId,
                    ClassName = r.Class?.ClassName ?? "Unknown",
                    Date = r.Date,
                    Status = r.Status,
                    Remarks = r.Remarks
                });

                return Ok(dtos);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "Failed to fetch student attendance", error = ex.Message });
            }
        }

        [HttpGet("export/class/{classId}")]
        [Authorize(Roles = "Teacher")]
        public async Task<IActionResult> ExportClassAttendance(Guid classId, [FromQuery] DateTime? startDate, [FromQuery] DateTime? endDate)
        {
            try
            {
                ExcelPackage.LicenseContext = LicenseContext.NonCommercial;

                var classInfo = await _classRepository.GetByIdAsync(classId);
                if (classInfo == null)
                    return NotFound(new { message = "Class not found" });

                var start = startDate ?? DateTime.UtcNow.AddMonths(-1);
                var end = endDate ?? DateTime.UtcNow;

                // Get students directly from classInfo
                var students = classInfo.Students ?? new List<Student>();
                var attendanceRecords = await _attendanceRepository.GetByClassAndDateRangeAsync(classId, start, end);

                using var package = new ExcelPackage();
                var worksheet = package.Workbook.Worksheets.Add("Attendance Report");

                // Header
                worksheet.Cells[1, 1].Value = "Attendance Report";
                worksheet.Cells[2, 1].Value = "Class:";
                worksheet.Cells[2, 2].Value = $"{classInfo.ClassName} - {classInfo.Section}";
                worksheet.Cells[3, 1].Value = "Period:";
                worksheet.Cells[3, 2].Value = $"{start:yyyy-MM-dd} to {end:yyyy-MM-dd}";

                // Column headers
                int row = 5;
                worksheet.Cells[row, 1].Value = "Roll Number";
                worksheet.Cells[row, 2].Value = "Student Name";
                worksheet.Cells[row, 3].Value = "Total Classes";
                worksheet.Cells[row, 4].Value = "Present";
                worksheet.Cells[row, 5].Value = "Absent";
                worksheet.Cells[row, 6].Value = "Late";
                worksheet.Cells[row, 7].Value = "Attendance %";

                // Style header row
                using (var range = worksheet.Cells[row, 1, row, 7])
                {
                    range.Style.Font.Bold = true;
                    range.Style.Fill.PatternType = OfficeOpenXml.Style.ExcelFillStyle.Solid;
                    range.Style.Fill.BackgroundColor.SetColor(System.Drawing.Color.LightGray);
                }

                // Data rows
                row++;
                foreach (var student in students.OrderBy(s => s.RollNumber))
                {
                    var studentAttendance = attendanceRecords.Where(a => a.StudentId == student.Id).ToList();
                    var totalClasses = studentAttendance.Count;
                    var present = studentAttendance.Count(a => a.Status == AttendanceStatus.Present);
                    var absent = studentAttendance.Count(a => a.Status == AttendanceStatus.Absent);
                    var late = studentAttendance.Count(a => a.Status == AttendanceStatus.Late);
                    var percentage = totalClasses > 0 ? (present * 100.0 / totalClasses) : 0;

                    worksheet.Cells[row, 1].Value = student.RollNumber;
                    worksheet.Cells[row, 2].Value = student.User?.FullName ?? "Unknown";
                    worksheet.Cells[row, 3].Value = totalClasses;
                    worksheet.Cells[row, 4].Value = present;
                    worksheet.Cells[row, 5].Value = absent;
                    worksheet.Cells[row, 6].Value = late;
                    worksheet.Cells[row, 7].Value = $"{percentage:F2}%";

                    row++;
                }

                // Auto-fit columns
                worksheet.Cells[worksheet.Dimension.Address].AutoFitColumns();

                var stream = new MemoryStream();
                package.SaveAs(stream);
                stream.Position = 0;

                var fileName = $"Attendance_{classInfo.ClassName}_{classInfo.Section}_{DateTime.UtcNow:yyyyMMdd}.xlsx";
                return File(stream, "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", fileName);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "Failed to export attendance", error = ex.Message });
            }
        }

        [HttpGet("export/class/{classId}/csv")]
        [Authorize(Roles = "Teacher")]
        public async Task<IActionResult> ExportClassAttendanceCSV(Guid classId, [FromQuery] DateTime? startDate, [FromQuery] DateTime? endDate)
        {
            try
            {
                var classInfo = await _classRepository.GetByIdAsync(classId);
                if (classInfo == null)
                    return NotFound(new { message = "Class not found" });

                var start = startDate ?? DateTime.UtcNow.AddMonths(-1);
                var end = endDate ?? DateTime.UtcNow;

                // Get students directly from classInfo
                var students = classInfo.Students ?? new List<Student>();
                var attendanceRecords = await _attendanceRepository.GetByClassAndDateRangeAsync(classId, start, end);

                var csv = new System.Text.StringBuilder();
                csv.AppendLine($"Attendance Report");
                csv.AppendLine($"Class:,{classInfo.ClassName} - {classInfo.Section}");
                csv.AppendLine($"Period:,{start:yyyy-MM-dd} to {end:yyyy-MM-dd}");
                csv.AppendLine();
                csv.AppendLine("Roll Number,Student Name,Total Classes,Present,Absent,Late,Attendance %");

                foreach (var student in students.OrderBy(s => s.RollNumber))
                {
                    var studentAttendance = attendanceRecords.Where(a => a.StudentId == student.Id).ToList();
                    var totalClasses = studentAttendance.Count;
                    var present = studentAttendance.Count(a => a.Status == AttendanceStatus.Present);
                    var absent = studentAttendance.Count(a => a.Status == AttendanceStatus.Absent);
                    var late = studentAttendance.Count(a => a.Status == AttendanceStatus.Late);
                    var percentage = totalClasses > 0 ? (present * 100.0 / totalClasses) : 0;

                    csv.AppendLine($"{student.RollNumber},{student.User?.FullName ?? "Unknown"},{totalClasses},{present},{absent},{late},{percentage:F2}%");
                }

                var bytes = System.Text.Encoding.UTF8.GetBytes(csv.ToString());
                var fileName = $"Attendance_{classInfo.ClassName}_{classInfo.Section}_{DateTime.UtcNow:yyyyMMdd}.csv";
                return File(bytes, "text/csv", fileName);
            }
            catch (Exception ex)
            {
                return StatusCode(500, new { message = "Failed to export attendance", error = ex.Message });
            }
        }
    }
}