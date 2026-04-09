using FinanceApp.Api.Data;
using FinanceApp.Api.DTOs;
using FinanceApp.Api.Models;
using Microsoft.EntityFrameworkCore;

namespace FinanceApp.Api.Services;

public interface ITransactionService
{
    Task<PagedResult<TransactionDto>> GetByAccountAsync(int accountId, int page, int pageSize,
        DateTime? from, DateTime? to, TransactionType? type, string? search);
    Task<TransactionDto?> GetByIdAsync(int id);
    Task<(TransactionDto? transaction, string? error)> CreateAsync(int accountId, CreateTransactionRequest request);
    Task<(TransactionDto? transaction, string? error)> UpdateAsync(int id, UpdateTransactionRequest request);
    Task<bool> DeleteAsync(int id);
    Task<(IEnumerable<AllocationDto>? allocations, string? error)> ReplaceAllocationsAsync(int transactionId, ReplaceAllocationsRequest request);
}

public class TransactionService(AppDbContext db) : ITransactionService
{
    public async Task<PagedResult<TransactionDto>> GetByAccountAsync(int accountId, int page, int pageSize,
        DateTime? from, DateTime? to, TransactionType? type, string? search)
    {
        var query = db.Transactions
            .Where(t => t.AccountId == accountId)
            .Include(t => t.Allocations).ThenInclude(a => a.Envelope)
            .AsQueryable();

        if (from.HasValue) query = query.Where(t => t.Date >= from.Value);
        if (to.HasValue) query = query.Where(t => t.Date <= to.Value);
        if (type.HasValue) query = query.Where(t => t.Type == type.Value);
        if (!string.IsNullOrWhiteSpace(search))
            query = query.Where(t => t.Payee.Contains(search) || (t.Description != null && t.Description.Contains(search)));

        var total = await query.CountAsync();
        var items = await query
            .OrderByDescending(t => t.Date)
            .Skip((page - 1) * pageSize)
            .Take(pageSize)
            .ToListAsync();

        return new PagedResult<TransactionDto>(items.Select(ToDto), total, page, pageSize);
    }

    public async Task<TransactionDto?> GetByIdAsync(int id)
    {
        var t = await db.Transactions
            .Include(t => t.Allocations).ThenInclude(a => a.Envelope)
            .FirstOrDefaultAsync(t => t.Id == id);
        return t is null ? null : ToDto(t);
    }

    public async Task<(TransactionDto? transaction, string? error)> CreateAsync(int accountId, CreateTransactionRequest request)
    {
        var account = await db.Accounts.FindAsync(accountId);
        if (account is null) return (null, "Account not found");

        if (request.Allocations is not null)
        {
            var allocSum = request.Allocations.Sum(a => a.Amount);
            if (Math.Round(allocSum, 2) != Math.Round(request.Amount, 2))
                return (null, $"Allocation sum {allocSum} does not match transaction amount {request.Amount}");
        }

        var transaction = new Transaction
        {
            AccountId = accountId,
            Type = request.Type,
            Amount = request.Amount,
            Payee = request.Payee,
            Description = request.Description,
            Date = request.Date
        };

        if (request.Allocations is not null)
        {
            foreach (var a in request.Allocations)
                transaction.Allocations.Add(new TransactionAllocation { EnvelopeId = a.EnvelopeId, Amount = a.Amount, Note = a.Note });
        }

        db.Transactions.Add(transaction);
        UpdateAccountBalance(account, request.Type, request.Amount);
        await db.SaveChangesAsync();

        // Reload with navigation
        return (await GetByIdAsync(transaction.Id), null);
    }

    public async Task<(TransactionDto? transaction, string? error)> UpdateAsync(int id, UpdateTransactionRequest request)
    {
        var transaction = await db.Transactions.Include(t => t.Account).FirstOrDefaultAsync(t => t.Id == id);
        if (transaction is null) return (null, "Transaction not found");

        // Reverse old effect on balance
        UpdateAccountBalance(transaction.Account, transaction.Type, -transaction.Amount);

        transaction.Type = request.Type;
        transaction.Amount = request.Amount;
        transaction.Payee = request.Payee;
        transaction.Description = request.Description;
        transaction.Date = request.Date;
        transaction.IsReconciled = request.IsReconciled;

        // Apply new effect
        UpdateAccountBalance(transaction.Account, request.Type, request.Amount);
        await db.SaveChangesAsync();

        return (await GetByIdAsync(id), null);
    }

    public async Task<bool> DeleteAsync(int id)
    {
        var transaction = await db.Transactions.Include(t => t.Account).FirstOrDefaultAsync(t => t.Id == id);
        if (transaction is null) return false;

        UpdateAccountBalance(transaction.Account, transaction.Type, -transaction.Amount);
        db.Transactions.Remove(transaction);
        await db.SaveChangesAsync();
        return true;
    }

    public async Task<(IEnumerable<AllocationDto>? allocations, string? error)> ReplaceAllocationsAsync(int transactionId, ReplaceAllocationsRequest request)
    {
        var transaction = await db.Transactions
            .Include(t => t.Allocations)
            .FirstOrDefaultAsync(t => t.Id == transactionId);
        if (transaction is null) return (null, "Transaction not found");

        var allocSum = request.Allocations.Sum(a => a.Amount);
        if (Math.Round(allocSum, 2) != Math.Round(transaction.Amount, 2))
            return (null, $"Allocation sum {allocSum} does not match transaction amount {transaction.Amount}");

        db.TransactionAllocations.RemoveRange(transaction.Allocations);
        foreach (var a in request.Allocations)
            transaction.Allocations.Add(new TransactionAllocation { EnvelopeId = a.EnvelopeId, Amount = a.Amount, Note = a.Note });

        await db.SaveChangesAsync();

        var updated = await db.TransactionAllocations
            .Where(a => a.TransactionId == transactionId)
            .Include(a => a.Envelope)
            .ToListAsync();

        return (updated.Select(ToAllocationDto), null);
    }

    private static void UpdateAccountBalance(Account account, TransactionType type, decimal amount)
    {
        account.Balance += type == TransactionType.Income ? amount : -amount;
    }

    private static TransactionDto ToDto(Transaction t)
    {
        var allocations = t.Allocations.Select(ToAllocationDto);
        var allocated = t.Allocations.Sum(a => a.Amount);
        return new TransactionDto(t.Id, t.AccountId, t.Type.ToString(), t.Amount,
            t.Payee, t.Description, t.Date, t.IsReconciled, t.CreatedAt,
            allocations, allocated, Math.Round(allocated, 2) >= Math.Round(t.Amount, 2));
    }

    private static AllocationDto ToAllocationDto(TransactionAllocation a) =>
        new(a.Id, a.EnvelopeId, a.Envelope?.Name ?? string.Empty, a.Amount, a.Note);
}
