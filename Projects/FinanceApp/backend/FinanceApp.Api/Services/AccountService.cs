using FinanceApp.Api.Data;
using FinanceApp.Api.DTOs;
using FinanceApp.Api.Models;
using Microsoft.EntityFrameworkCore;

namespace FinanceApp.Api.Services;

public interface IAccountService
{
    Task<IEnumerable<AccountDto>> GetAllAsync();
    Task<AccountDetailDto?> GetByIdAsync(int id);
    Task<AccountDto> CreateAsync(CreateAccountRequest request);
    Task<AccountDto?> UpdateAsync(int id, UpdateAccountRequest request);
    Task<bool> DeleteAsync(int id);
}

public class AccountService(AppDbContext db) : IAccountService
{
    public async Task<IEnumerable<AccountDto>> GetAllAsync()
    {
        var accounts = await db.Accounts
            .Include(a => a.Envelopes)
            .Include(a => a.Transactions).ThenInclude(t => t.Allocations)
            .ToListAsync();

        return accounts.Select(ToDto);
    }

    public async Task<AccountDetailDto?> GetByIdAsync(int id)
    {
        var account = await db.Accounts
            .Include(a => a.Envelopes).ThenInclude(e => e.Allocations)
            .FirstOrDefaultAsync(a => a.Id == id);

        if (account is null) return null;

        var envelopes = account.Envelopes.Select(e =>
        {
            var spent = e.Allocations.Sum(a => a.Amount);
            return new EnvelopeSummaryDto(e.Id, e.Name, e.BudgetedAmount, spent, e.BudgetedAmount - spent, e.IsActive);
        });

        return new AccountDetailDto(account.Id, account.Name, account.Type.ToString(),
            account.Balance, account.Notes, account.CreatedAt, envelopes);
    }

    public async Task<AccountDto> CreateAsync(CreateAccountRequest request)
    {
        var account = new Account
        {
            Name = request.Name,
            Type = request.Type,
            Notes = request.Notes,
            Balance = 0
        };
        db.Accounts.Add(account);
        await db.SaveChangesAsync();
        return ToDto(account);
    }

    public async Task<AccountDto?> UpdateAsync(int id, UpdateAccountRequest request)
    {
        var account = await db.Accounts.FindAsync(id);
        if (account is null) return null;

        account.Name = request.Name;
        account.Type = request.Type;
        account.Notes = request.Notes;
        await db.SaveChangesAsync();
        return ToDto(account);
    }

    public async Task<bool> DeleteAsync(int id)
    {
        var account = await db.Accounts.FindAsync(id);
        if (account is null) return false;
        db.Accounts.Remove(account);
        await db.SaveChangesAsync();
        return true;
    }

    private static AccountDto ToDto(Account a)
    {
        var unallocated = a.Transactions.Count(t =>
            t.Allocations.Sum(al => al.Amount) < t.Amount);
        return new AccountDto(a.Id, a.Name, a.Type.ToString(), a.Balance,
            a.Notes, a.CreatedAt, a.Envelopes.Count, unallocated);
    }
}
