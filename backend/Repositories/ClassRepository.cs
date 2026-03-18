using Microsoft.EntityFrameworkCore;
using SmartClassroom.Api.Data;
using SmartClassroom.Api.Models;

namespace SmartClassroom.Api.Repositories
{
    public class ClassRepository : IClassRepository
    {
        private readonly ApplicationDbContext _context;

        public ClassRepository(ApplicationDbContext context)
        {
            _context = context;
        }

        public async Task<Class> CreateAsync(Class cls)
        {
            cls.Id = Guid.NewGuid();
            _context.Classes.Add(cls);
            await _context.SaveChangesAsync();
            return cls;
        }

        public async Task<bool> DeleteAsync(Guid id)
        {
            var existing = await _context.Classes.FindAsync(id);
            if (existing == null) return false;
            _context.Classes.Remove(existing);
            await _context.SaveChangesAsync();
            return true;
        }

        public async Task<IEnumerable<Class>> GetAllAsync()
        {
            return await _context.Classes
                .Include(c => c.Teacher)
                .Include(c => c.Students)
                .ToListAsync();
        }

        public async Task<IEnumerable<Class>> GetByTeacherAsync(Guid teacherId)
        {
            return await _context.Classes
                .Include(c => c.Teacher)
                .Include(c => c.Students)
                .Where(c => c.TeacherId == teacherId)
                .ToListAsync();
        }

        public async Task<IEnumerable<Class>> GetByStudentUserAsync(Guid userId)
        {
            // Get all class IDs the user is enrolled in (via Student entity)
            var classIds = await _context.Students
                .Where(s => s.UserId == userId)
                .Select(s => s.ClassId)
                .ToListAsync();

            return await _context.Classes
                .Include(c => c.Teacher)
                .Include(c => c.Students)
                .Where(c => classIds.Contains(c.Id))
                .ToListAsync();
        }

        public async Task<Class?> GetByIdAsync(Guid id)
        {
            return await _context.Classes
                .Include(c => c.Teacher)
                .Include(c => c.Students)
                    .ThenInclude(s => s.User)
                .FirstOrDefaultAsync(c => c.Id == id);
        }

        public async Task<bool> UpdateAsync(Class cls)
        {
            var existing = await _context.Classes.FindAsync(cls.Id);
            if (existing == null) return false;

            existing.ClassName = cls.ClassName;
            existing.Section = cls.Section;
            existing.Subject = cls.Subject;

            await _context.SaveChangesAsync();
            return true;
        }

        public async Task<bool> AddStudentAsync(Guid classId, Guid userId)
        {
            // Check if user is already enrolled in this class
            var existing = await _context.Students
                .AnyAsync(s => s.ClassId == classId && s.UserId == userId);
            if (existing) return false;

            // Get user for enrollment number generation
            var user = await _context.Users.FindAsync(userId);
            if (user == null) return false;

            var student = new Student
            {
                Id = Guid.NewGuid(),
                ClassId = classId,
                UserId = userId,
                RollNumber = $"R{DateTime.UtcNow:yyyyMMdd}{Guid.NewGuid().ToString()[..4].ToUpper()}",
                EnrollmentNo = $"EN{DateTime.UtcNow.Year}{Guid.NewGuid().ToString()[..6].ToUpper()}"
            };

            _context.Students.Add(student);
            await _context.SaveChangesAsync();
            return true;
        }

        public async Task<bool> RemoveStudentAsync(Guid classId, Guid userId)
        {
            var existing = await _context.Students
                .FirstOrDefaultAsync(s => s.ClassId == classId && s.UserId == userId);
            if (existing == null) return false;

            _context.Students.Remove(existing);
            await _context.SaveChangesAsync();
            return true;
        }

        public async Task<IEnumerable<object>> GetClassStudentsAsync(Guid classId)
        {
            return await _context.Students
                .Include(s => s.User)
                .Where(s => s.ClassId == classId)
                .Select(s => new
                {
                    Id = s.Id,
                    UserId = s.UserId,
                    FullName = s.User!.FullName,
                    Email = s.User!.Email,
                    RollNumber = s.RollNumber,
                    EnrollmentNo = s.EnrollmentNo,
                    Department = s.User!.Department
                })
                .OrderBy(s => s.RollNumber)
                .ToListAsync();
        }
    }
}
