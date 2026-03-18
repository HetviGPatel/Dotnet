using SmartClassroom.Api.Models;

namespace SmartClassroom.Api.Repositories
{
    public interface IAnnouncementRepository
    {
        Task<Announcement> CreateAsync(Announcement announcement);
        Task<bool> UpdateAsync(Announcement announcement);
        Task<bool> DeleteAsync(Guid id);
        Task<Announcement?> GetByIdAsync(Guid id);
        Task<IEnumerable<Announcement>> GetByClassAsync(Guid classId);
        Task<IEnumerable<Announcement>> GetRecentAsync(int count = 10);
    }
}
