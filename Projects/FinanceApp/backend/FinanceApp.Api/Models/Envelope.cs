namespace FinanceApp.Api.Models;

public class Envelope
{
    public int Id { get; set; }
    public int AccountId { get; set; }
    public string Name { get; set; } = string.Empty;
    public decimal BudgetedAmount { get; set; }
    public string? Notes { get; set; }
    public bool IsActive { get; set; } = true;
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    public Account Account { get; set; } = null!;
    public ICollection<TransactionAllocation> Allocations { get; set; } = new List<TransactionAllocation>();
}
