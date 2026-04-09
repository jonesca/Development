using FinanceApp.Api.Data;
using FinanceApp.Api.DTOs;
using FinanceApp.Api.Models;
using Microsoft.EntityFrameworkCore;

namespace FinanceApp.Api.Services;

public interface IEnvelopeService
{
    Task<IEnumerable<EnvelopeDto>> GetByAccountAsync(int accountId);
    Task<EnvelopeDto?> GetByIdAsync(int id);
    Task<EnvelopeDto?> CreateAsync(int accountId, CreateEnvelopeRequest request);
    Task<EnvelopeDto?> UpdateAsync(int id, UpdateEnvelopeRequest request);
    Task<bool> DeleteAsync(int id);
}

public class EnvelopeService(AppDbContext db) : IEnvelopeService
{
    public async Task<IEnumerable<EnvelopeDto>> GetByAccountAsync(int accountId)
    {
        var envelopes = await db.Envelopes
            .Where(e => e.AccountId == accountId)
            .Include(e => e.Allocations)
            .ToListAsync();

        return envelopes.Select(ToDto);
    }

    public async Task<EnvelopeDto?> GetByIdAsync(int id)
    {
        var envelope = await db.Envelopes
            .Include(e => e.Allocations)
            .FirstOrDefaultAsync(e => e.Id == id);

        return envelope is null ? null : ToDto(envelope);
    }

    public async Task<EnvelopeDto?> CreateAsync(int accountId, CreateEnvelopeRequest request)
    {
        var accountExists = await db.Accounts.AnyAsync(a => a.Id == accountId);
        if (!accountExists) return null;

        var envelope = new Envelope
        {
            AccountId = accountId,
            Name = request.Name,
            BudgetedAmount = request.BudgetedAmount,
            Notes = request.Notes
        };
        db.Envelopes.Add(envelope);
        await db.SaveChangesAsync();
        return ToDto(envelope);
    }

    public async Task<EnvelopeDto?> UpdateAsync(int id, UpdateEnvelopeRequest request)
    {
        var envelope = await db.Envelopes.Include(e => e.Allocations).FirstOrDefaultAsync(e => e.Id == id);
        if (envelope is null) return null;

        envelope.Name = request.Name;
        envelope.BudgetedAmount = request.BudgetedAmount;
        envelope.Notes = request.Notes;
        envelope.IsActive = request.IsActive;
        await db.SaveChangesAsync();
        return ToDto(envelope);
    }

    public async Task<bool> DeleteAsync(int id)
    {
        var envelope = await db.Envelopes.FindAsync(id);
        if (envelope is null) return false;
        db.Envelopes.Remove(envelope);
        await db.SaveChangesAsync();
        return true;
    }

    private static EnvelopeDto ToDto(Envelope e)
    {
        var spent = e.Allocations.Sum(a => a.Amount);
        return new EnvelopeDto(e.Id, e.AccountId, e.Name, e.BudgetedAmount,
            spent, e.BudgetedAmount - spent, e.Notes, e.IsActive, e.CreatedAt);
    }
}
