using FinanceApp.Api.Models;
using Microsoft.EntityFrameworkCore;

namespace FinanceApp.Api.Data;

public class AppDbContext(DbContextOptions<AppDbContext> options) : DbContext(options)
{
    public DbSet<Account> Accounts => Set<Account>();
    public DbSet<Envelope> Envelopes => Set<Envelope>();
    public DbSet<Transaction> Transactions => Set<Transaction>();
    public DbSet<TransactionAllocation> TransactionAllocations => Set<TransactionAllocation>();

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        modelBuilder.Entity<Account>(e =>
        {
            e.Property(p => p.Balance).HasColumnType("TEXT");
            e.Property(p => p.Type).HasConversion<string>();
        });

        modelBuilder.Entity<Envelope>(e =>
        {
            e.Property(p => p.BudgetedAmount).HasColumnType("TEXT");
            e.HasIndex(p => p.AccountId);
            e.HasOne(p => p.Account)
             .WithMany(a => a.Envelopes)
             .HasForeignKey(p => p.AccountId)
             .OnDelete(DeleteBehavior.Cascade);
        });

        modelBuilder.Entity<Transaction>(e =>
        {
            e.Property(p => p.Amount).HasColumnType("TEXT");
            e.Property(p => p.Type).HasConversion<string>();
            e.HasIndex(p => p.AccountId);
            e.HasOne(p => p.Account)
             .WithMany(a => a.Transactions)
             .HasForeignKey(p => p.AccountId)
             .OnDelete(DeleteBehavior.Cascade);
        });

        modelBuilder.Entity<TransactionAllocation>(e =>
        {
            e.Property(p => p.Amount).HasColumnType("TEXT");
            e.HasIndex(p => new { p.TransactionId, p.EnvelopeId }).IsUnique();
            e.HasOne(p => p.Transaction)
             .WithMany(t => t.Allocations)
             .HasForeignKey(p => p.TransactionId)
             .OnDelete(DeleteBehavior.Cascade);
            e.HasOne(p => p.Envelope)
             .WithMany(env => env.Allocations)
             .HasForeignKey(p => p.EnvelopeId)
             .OnDelete(DeleteBehavior.Cascade);
        });
    }
}
