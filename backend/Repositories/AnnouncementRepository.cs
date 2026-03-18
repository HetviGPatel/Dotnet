using Microsoft.EntityFrameworkCore;
using SmartClassroom.Api.Data;
using SmartClassroom.Api.Models;

namespace SmartClassroom.Api.Repositories
{
    public class AnnouncementRepository : IAnnouncementRepository
    {
        private readonly ApplicationDbContext _context;

        public AnnouncementRepository(ApplicationDbContext context)
        {
            _context = context;
        }

        public async Task<Announcement> CreateAsync(Announcement announcement)
        {
            announcement.Id = Guid.NewGuid();
            announcement.PostedAt = DateTime.UtcNow;
            _context.Announcements.Add(announcement);
            await _context.SaveChangesAsync();
            return announcement;
        }

        public async Task<bool> DeleteAsync(Guid id)
        {
            var existing = await _context.Announcements.FindAsync(id);
            if (existing == null) return false;
            _context.Announcements.Remove(existing);
            await _context.SaveChangesAsync();
            return true;
        }

        public async Task<Announcement?> GetByIdAsync(Guid id)
        {
            return await _context.Announcements.FindAsync(id);
        }

        public async Task<IEnumerable<Announcement>> GetByClassAsync(Guid classId)
        {
            return await _context.Announcements
                .Where(a => a.ClassId == classId)
                .OrderByDescending(a => a.PostedAt)
                .ToListAsync();
        }

        public async Task<IEnumerable<Announcement>> GetRecentAsync(int count = 10)
        {
            return await _context.Announcements
                .OrderByDescending(a => a.PostedAt)
                .Take(count)
                .ToListAsync();
        }

        public async Task<bool> UpdateAsync(Announcement announcement)
        {
            var existing = await _context.Announcements.FindAsync(announcement.Id);
            if (existing == null) return false;

            existing.Title = announcement.Title;
            existing.Content = announcement.Content;
            existing.Importance = announcement.Importance;
            await _context.SaveChangesAsync();
            return true;
        }
    }
}
