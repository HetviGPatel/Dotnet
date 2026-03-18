using Microsoft.EntityFrameworkCore;
using SmartClassroom.Api.Models;

namespace SmartClassroom.Api.Data
{
    public class ApplicationDbContext : DbContext
    {
        public ApplicationDbContext(DbContextOptions<ApplicationDbContext> options) : base(options) { }

        public DbSet<User> Users => Set<User>();
        public DbSet<Class> Classes => Set<Class>();
        public DbSet<Student> Students => Set<Student>();
        public DbSet<Assignment> Assignments => Set<Assignment>();
        public DbSet<Submission> Submissions => Set<Submission>();
        public DbSet<Announcement> Announcements => Set<Announcement>();
        public DbSet<Attendance> Attendances => Set<Attendance>();

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            base.OnModelCreating(modelBuilder);

            modelBuilder.Entity<User>(entity =>
            {
                entity.HasIndex(u => u.Email).IsUnique();
                entity.Property(u => u.Role).IsRequired();
                entity.Property(u => u.FullName).IsRequired();
                entity.Property(u => u.CreatedAt).HasDefaultValueSql("GETUTCDATE()");
            });

            modelBuilder.Entity<Class>(entity =>
            {
                entity.Property(c => c.ClassName).IsRequired();
                entity.HasOne(c => c.Teacher)
                      .WithMany(u => u.Classes)
                      .HasForeignKey(c => c.TeacherId)
                      .OnDelete(DeleteBehavior.Restrict);
            });

            modelBuilder.Entity<Student>(entity =>
            {
                entity.HasOne(s => s.User)
                      .WithMany(u => u.StudentProfiles)
                      .HasForeignKey(s => s.UserId)
                      .OnDelete(DeleteBehavior.Cascade);

                entity.HasOne(s => s.Class)
                      .WithMany(c => c.Students)
                      .HasForeignKey(s => s.ClassId)
                      .OnDelete(DeleteBehavior.Cascade);

                entity.HasIndex(s => new { s.ClassId, s.RollNumber }).IsUnique();
            });

            modelBuilder.Entity<Assignment>(entity =>
            {
                entity.HasOne(a => a.Class)
                      .WithMany(c => c.Assignments)
                      .HasForeignKey(a => a.ClassId)
                      .OnDelete(DeleteBehavior.Cascade);

                entity.Property(a => a.CreatedAt).HasDefaultValueSql("GETUTCDATE()");
            });

            modelBuilder.Entity<Submission>(entity =>
            {
                entity.HasOne(s => s.Assignment)
                      .WithMany(a => a.Submissions)
                      .HasForeignKey(s => s.AssignmentId)
                      .OnDelete(DeleteBehavior.Cascade);

                entity.HasOne(s => s.Student)
                      .WithMany(st => st.Submissions)
                      .HasForeignKey(s => s.StudentId)
                      .OnDelete(DeleteBehavior.Cascade);

                entity.Property(s => s.SubmittedAt).HasDefaultValueSql("GETUTCDATE()");
            });

            modelBuilder.Entity<Announcement>(entity =>
            {
                entity.HasOne(a => a.Class)
                      .WithMany(c => c.Announcements)
                      .HasForeignKey(a => a.ClassId)
                      .OnDelete(DeleteBehavior.Cascade);

                entity.Property(a => a.PostedAt).HasDefaultValueSql("GETUTCDATE()");
            });

            modelBuilder.Entity<Attendance>(entity =>
            {
                entity.HasOne(a => a.Class)
                      .WithMany(c => c.Attendances)
                      .HasForeignKey(a => a.ClassId)
                      .OnDelete(DeleteBehavior.Cascade);

                entity.HasOne(a => a.Student)
                      .WithMany(s => s.Attendances)
                      .HasForeignKey(a => a.StudentId)
                      .OnDelete(DeleteBehavior.Cascade);

                entity.HasIndex(a => new { a.ClassId, a.StudentId, a.Date }).IsUnique();
            });
        }
    }
}
