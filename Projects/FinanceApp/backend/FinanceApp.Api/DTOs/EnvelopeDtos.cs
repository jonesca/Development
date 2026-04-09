namespace FinanceApp.Api.DTOs;

public record EnvelopeDto(
    int Id,
    int AccountId,
    string Name,
    decimal BudgetedAmount,
    decimal Spent,
    decimal Remaining,
    string? Notes,
    bool IsActive,
    DateTime CreatedAt
);

public record EnvelopeSummaryDto(
    int Id,
    string Name,
    decimal BudgetedAmount,
    decimal Spent,
    decimal Remaining,
    bool IsActive
);

public record CreateEnvelopeRequest(
    string Name,
    decimal BudgetedAmount,
    string? Notes
);

public record UpdateEnvelopeRequest(
    string Name,
    decimal BudgetedAmount,
    string? Notes,
    bool IsActive
);
