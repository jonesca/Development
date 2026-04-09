using FinanceApp.Api.Data;
using Microsoft.EntityFrameworkCore;

namespace FinanceApp.Api.Services;

public record DashboardSummary(
    int TotalAccounts,
    decimal TotalBalance,
    int UnallocatedTransactions,
    IEnumerable<AccountSummaryItem> Accounts
);

public record AccountSummaryItem(
    int Id,
    string Name,
    string Type,
    decimal Balance,
    int UnallocatedCount,
    IEnumerable<EnvelopeBudgetItem> Envelopes
);

public record EnvelopeBudgetItem(
    int Id,
    string Name,
    decimal Budgeted,
    decimal Spent,
    decimal Remaining
);

public interface ISummaryService
{
    Task<DashboardSummary> GetDashboardAsync();
}

public class SummaryService(AppDbContext db) : ISummaryService
{
    public async Task<DashboardSummary> GetDashboardAsync()
    {
        var accounts = await db.Accounts
            .Include(a => a.Envelopes).ThenInclude(e => e.Allocations)
            .Include(a => a.Transactions).ThenInclude(t => t.Allocations)
            .ToListAsync();

        var accountItems = accounts.Select(a =>
        {
            var unallocated = a.Transactions.Count(t =>
                Math.Round(t.Allocations.Sum(al => al.Amount), 2) < Math.Round(t.Amount, 2));

            var envelopes = a.Envelopes.Where(e => e.IsActive).Select(e =>
            {
                var spent = e.Allocations.Sum(al => al.Amount);
                return new EnvelopeBudgetItem(e.Id, e.Name, e.BudgetedAmount, spent, e.BudgetedAmount - spent);
            });

            return new AccountSummaryItem(a.Id, a.Name, a.Type.ToString(), a.Balance, unallocated, envelopes);
        }).ToList();

        return new DashboardSummary(
            accounts.Count,
            accounts.Sum(a => a.Balance),
            accountItems.Sum(a => a.UnallocatedCount),
            accountItems
        );
    }
}
