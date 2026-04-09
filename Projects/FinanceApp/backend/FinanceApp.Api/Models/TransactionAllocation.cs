namespace FinanceApp.Api.Models;

public class TransactionAllocation
{
    public int Id { get; set; }
    public int TransactionId { get; set; }
    public int EnvelopeId { get; set; }
    public decimal Amount { get; set; }
    public string? Note { get; set; }

    public Transaction Transaction { get; set; } = null!;
    public Envelope Envelope { get; set; } = null!;
}
