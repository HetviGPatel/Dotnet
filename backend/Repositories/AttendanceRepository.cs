using Microsoft.EntityFrameworkCore;
using SmartClassroom.Api.Data;
using SmartClassroom.Api.Dtos.Attendance;
using SmartClassroom.Api.Models;

namespace SmartClassroom.Api.Repositories
{
    public class AttendanceRepository : IAttendanceRepository
    {
        private readonly ApplicationDbContext _context;

        public AttendanceRepository(ApplicationDbContext context)
        {
            _context = context;
        }

        public async Task<bool> MarkAttendanceAsync(Attendance attendance)
        {
            try
            {
                var existing = await _context.Attendances
                    .FirstOrDefaultAsync(a => a.ClassId == attendance.ClassId && a.StudentId == attendance.StudentId && a.Date.Date == attendance.Date.Date);

                if (existing != null)
                {
                    existing.Status = attendance.Status;
                    existing.Remarks = attendance.Remarks;
                }
                else
                {
                    attendance.Id = Guid.NewGuid();
                    attendance.Date = attendance.Date.Date;
                    _context.Attendances.Add(attendance);
                }

                await _context.SaveChangesAsync();
                return true;
            }
            catch
            {
                return false;
            }
        }

        public async Task<bool> MarkBulkAttendanceAsync(List<AttendanceMarkDto> attendanceList)
        {
            using var transaction = await _context.Database.BeginTransactionAsync();
            try
            {
                foreach (var dto in attendanceList)
                {
                    var existing = await _context.Attendances
                        .FirstOrDefaultAsync(a => a.ClassId == dto.ClassId && a.StudentId == dto.StudentId && a.Date.Date == dto.Date.Date);

                    if (existing != null)
                    {
                        existing.Status = dto.Status;
                        existing.Remarks = dto.Remarks;
                    }
                    else
                    {
                        var attendance = new Attendance
                        {
                            Id = Guid.NewGuid(),
                            ClassId = dto.ClassId,
                            StudentId = dto.StudentId,
                            Date = dto.Date == default ? DateTime.UtcNow.Date : dto.Date.Date,
                            Status = dto.Status,
                            Remarks = dto.Remarks
                        };
                        _context.Attendances.Add(attendance);
                    }
                }

                await _context.SaveChangesAsync();
                await transaction.CommitAsync();
                return true;
            }
            catch
            {
                await transaction.RollbackAsync();
                return false;
            }
        }

        public async Task<List<StudentWithAttendanceDto>> GetStudentsWithAttendanceAsync(Guid classId, DateTime date)
        {
            var students = await _context.Students
                .Include(s => s.User)
                .Where(s => s.ClassId == classId)
                .ToListAsync();

            var attendanceRecords = await _context.Attendances
                .Where(a => a.ClassId == classId && a.Date.Date == date.Date)
                .ToListAsync();

            var attendanceMap = attendanceRecords.ToDictionary(a => a.StudentId);

            return students.Select(s => new StudentWithAttendanceDto
            {
                StudentId = s.Id,
                StudentName = s.User?.FullName ?? "Unknown",
                RollNumber = s.RollNumber,
                Status = attendanceMap.ContainsKey(s.Id) ? attendanceMap[s.Id].Status : null,
                Remarks = attendanceMap.ContainsKey(s.Id) ? attendanceMap[s.Id].Remarks : null,
                HasAttendance = attendanceMap.ContainsKey(s.Id)
            }).OrderBy(s => s.RollNumber).ToList();
        }

        public async Task<IEnumerable<Attendance>> GetByClassAndDateAsync(Guid classId, DateTime date)
        {
            return await _context.Attendances
                .Include(a => a.Student)
                .ThenInclude(s => s!.User)
                .Where(a => a.ClassId == classId && a.Date.Date == date.Date)
                .ToListAsync();
        }

        public async Task<IEnumerable<Attendance>> GetByStudentAsync(Guid userId)
        {
            // Find all Student entities for this User across all classes
            var studentIds = await _context.Students
                .Where(s => s.UserId == userId)
                .Select(s => s.Id)
                .ToListAsync();

            return await _context.Attendances
                .Include(a => a.Class)
                .Where(a => studentIds.Contains(a.StudentId))
                .OrderByDescending(a => a.Date)
                .ToListAsync();
        }

        public async Task<AttendanceSummaryDto> GetStudentSummaryAsync(Guid userId, Guid classId)
        {
            // First, find the Student entity by UserId (not StudentId)
            var student = await _context.Students
                .Include(s => s.User)
                .FirstOrDefaultAsync(s => s.UserId == userId && s.ClassId == classId);

            if (student == null)
            {
                return new AttendanceSummaryDto
                {
                    StudentId = userId,
                    StudentName = "Student not found",
                    PresentCount = 0,
                    AbsentCount = 0,
                    LateCount = 0,
                    TotalDays = 0
                };
            }

            var attendance = await _context.Attendances
                .Where(a => a.StudentId == student.Id && a.ClassId == classId)
                .ToListAsync();

            var present = attendance.Count(a => a.Status == AttendanceStatus.Present);
            var absent = attendance.Count(a => a.Status == AttendanceStatus.Absent);
            var late = attendance.Count(a => a.Status == AttendanceStatus.Late);
            var total = attendance.Count;

            return new AttendanceSummaryDto
            {
                StudentId = userId,
                StudentName = student.User?.FullName ?? "Unknown",
                PresentCount = present,
                AbsentCount = absent,
                LateCount = late,
                TotalDays = total
            };
        }

        public async Task<IEnumerable<Attendance>> GetByClassAndDateRangeAsync(Guid classId, DateTime startDate, DateTime endDate)
        {
            return await _context.Attendances
                .Include(a => a.Student)
                .ThenInclude(s => s!.User)
                .Where(a => a.ClassId == classId && a.Date.Date >= startDate.Date && a.Date.Date <= endDate.Date)
                .OrderBy(a => a.Date)
                .ToListAsync();
        }
    }
}
