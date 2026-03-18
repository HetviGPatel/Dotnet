using SmartClassroom.Api.Models;

namespace SmartClassroom.Api.Repositories
{
    public interface IClassRepository
    {
        Task<IEnumerable<Class>> GetAllAsync();
        Task<IEnumerable<Class>> GetByTeacherAsync(Guid teacherId);
        Task<IEnumerable<Class>> GetByStudentUserAsync(Guid userId);
        Task<Class?> GetByIdAsync(Guid id);
        Task<Class> CreateAsync(Class cls);
        Task<bool> UpdateAsync(Class cls);
        Task<bool> DeleteAsync(Guid id);

        Task<bool> AddStudentAsync(Guid classId, Guid userId);
        Task<bool> RemoveStudentAsync(Guid classId, Guid userId);
        Task<IEnumerable<object>> GetClassStudentsAsync(Guid classId);
    }
}
