using FinanceTrackerBackend.Entities;
using Microsoft.EntityFrameworkCore;

namespace FinanceTrackerBackend.Data;

public class AppDbContext : DbContext
{
    public AppDbContext(DbContextOptions<AppDbContext> options) : base(options) { }

    public DbSet<User> Users => Set<User>();
    public DbSet<Category> Categories => Set<Category>();
    public DbSet<Transaction> Transactions => Set<Transaction>();

    protected override void OnModelCreating(ModelBuilder builder)
    {
        base.OnModelCreating(builder);

        // Разрешаем категории существовать без привязки к пользователю (на всякий случай)
        builder.Entity<Category>().Property(c => c.UserId).IsRequired(false);

        builder.Entity<Transaction>()
            .HasOne(t => t.Category)
            .WithMany(c => c.Transactions)
            .HasForeignKey(t => t.CategoryId)
            .OnDelete(DeleteBehavior.Restrict);

        builder.Entity<Transaction>()
            .HasIndex(t => new { t.UserId, t.Date, t.IsIncome });
    }
}