using FinanceApp.Api.Models;

namespace FinanceApp.Api.DTOs;

public record TransactionDto(
    int Id,
    int AccountId,
    string Type,
    decimal Amount,
    string Payee,
    string? Description,
    DateTime Date,
    bool IsReconciled,
    DateTime CreatedAt,
    IEnumerable<AllocationDto> Allocations,
    decimal AllocatedAmount,
    bool IsFullyAllocated
);

public record AllocationDto(
    int Id,
    int EnvelopeId,
    string EnvelopeName,
    decimal Amount,
    string? Note
);

public record CreateTransactionRequest(
    TransactionType Type,
    decimal Amount,
    string Payee,
    string? Description,
    DateTime Date,
    IEnumerable<CreateAllocationRequest>? Allocations
);

public record UpdateTransactionRequest(
    TransactionType Type,
    decimal Amount,
    string Payee,
    string? Description,
    DateTime Date,
    bool IsReconciled
);

public record CreateAllocationRequest(
    int EnvelopeId,
    decimal Amount,
    string? Note
);

public record ReplaceAllocationsRequest(
    IEnumerable<CreateAllocationRequest> Allocations
);

public record PagedResult<T>(
    IEnumerable<T> Items,
    int TotalCount,
    int Page,
    int PageSize
);
