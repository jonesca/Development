namespace FinanceApp.Api.Models;

public enum AccountType { Checking, Savings, Cash, CreditCard }

public class Account
{
    public int Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public AccountType Type { get; set; }
    public decimal Balance { get; set; }
    public string? Notes { get; set; }
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

    public ICollection<Envelope> Envelopes { get; set; } = new List<Envelope>();
    public ICollection<Transaction> Transactions { get; set; } = new List<Transaction>();
}
