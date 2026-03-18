using SmartClassroom.Api.Dtos.Attendance;
using SmartClassroom.Api.Models;

namespace SmartClassroom.Api.Repositories
{
    public interface IAttendanceRepository
    {
        Task<bool> MarkAttendanceAsync(Attendance attendance);
        Task<bool> MarkBulkAttendanceAsync(List<AttendanceMarkDto> attendanceList);
        Task<IEnumerable<Attendance>> GetByClassAndDateAsync(Guid classId, DateTime date);
        Task<IEnumerable<Attendance>> GetByStudentAsync(Guid userId);
        Task<AttendanceSummaryDto> GetStudentSummaryAsync(Guid userId, Guid classId);
        Task<List<StudentWithAttendanceDto>> GetStudentsWithAttendanceAsync(Guid classId, DateTime date);
        Task<IEnumerable<Attendance>> GetByClassAndDateRangeAsync(Guid classId, DateTime startDate, DateTime endDate);
    }
}
