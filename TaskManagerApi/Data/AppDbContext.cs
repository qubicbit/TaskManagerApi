using Microsoft.EntityFrameworkCore;
using TaskManagerApi.Models;

namespace TaskManagerApi.Data
{
    public class AppDbContext : DbContext
    {
        public AppDbContext(DbContextOptions<AppDbContext> options) : base(options)
        {
        }

        public DbSet<TaskItem> Tasks { get; set; }

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            base.OnModelCreating(modelBuilder);

            modelBuilder.Entity<TaskItem>().HasData(
                new TaskItem
                {
                    Id = 1,
                    Title = "Update graphics drivers",
                    Description = "Download and install the latest NVIDIA drivers",
                    IsCompleted = false,
                    CreatedAt = new DateTime(2024, 01, 01, 12, 00, 00)
                },
                new TaskItem
                {
                    Id = 2,
                    Title = "Backup important files",
                    Description = "Copy documents and photos to external SSD",
                    IsCompleted = true,
                    CreatedAt = new DateTime(2025, 02, 04, 12, 00, 00)
                },
                new TaskItem
                {
                    Id = 3,
                    Title = "Clean up disk space",
                    Description = "Remove temporary files and uninstall unused programs",
                    IsCompleted = false,
                    CreatedAt = new DateTime(2026, 03, 10, 12, 00, 00)
                }
            );
        }
    }
}
