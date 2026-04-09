namespace FinanceApp.Api.Models;

public enum TransactionType { Income, Expense, Transfer }

public class Transaction
{
    public int Id { get; set; }
    public int AccountId { get; set; }
    public TransactionType Type { get; set; }
    public decimal Amount { get; set; }
    public string Payee { get; set; } = string.Empty;
    public string? Description { get; set; }
    public DateTime Date { get; set; }
    public bool IsReconciled { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    public Account Account { get; set; } = null!;
    public ICollection<TransactionAllocation> Allocations { get; set; } = new List<TransactionAllocation>();
}
