using FinanceApp.Api.Models;

namespace FinanceApp.Api.DTOs;

public record AccountDto(
    int Id,
    string Name,
    string Type,
    decimal Balance,
    string? Notes,
    DateTime CreatedAt,
    int EnvelopeCount,
    int UnallocatedTransactionCount
);

public record AccountDetailDto(
    int Id,
    string Name,
    string Type,
    decimal Balance,
    string? Notes,
    DateTime CreatedAt,
    IEnumerable<EnvelopeSummaryDto> Envelopes
);

public record CreateAccountRequest(
    string Name,
    AccountType Type,
    string? Notes
);

public record UpdateAccountRequest(
    string Name,
    AccountType Type,
    string? Notes
);
