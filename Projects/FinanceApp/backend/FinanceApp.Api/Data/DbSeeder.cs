using FinanceApp.Api.Models;

namespace FinanceApp.Api.Data;

public static class DbSeeder
{
    public static void Seed(AppDbContext db)
    {
        if (db.Accounts.Any()) return;

        var checking = new Account { Name = "Main Checking", Type = AccountType.Checking, Balance = 3250.00m };
        var savings = new Account { Name = "Emergency Fund", Type = AccountType.Savings, Balance = 10000.00m };
        db.Accounts.AddRange(checking, savings);
        db.SaveChanges();

        var groceries = new Envelope { AccountId = checking.Id, Name = "Groceries", BudgetedAmount = 600 };
        var rent = new Envelope { AccountId = checking.Id, Name = "Rent", BudgetedAmount = 1500 };
        var utilities = new Envelope { AccountId = checking.Id, Name = "Utilities", BudgetedAmount = 200 };
        var entertainment = new Envelope { AccountId = checking.Id, Name = "Entertainment", BudgetedAmount = 150 };
        var emergencyEnv = new Envelope { AccountId = savings.Id, Name = "Emergency Reserve", BudgetedAmount = 10000 };
        db.Envelopes.AddRange(groceries, rent, utilities, entertainment, emergencyEnv);
        db.SaveChanges();

        var today = DateTime.UtcNow.Date;
        var t1 = new Transaction { AccountId = checking.Id, Type = TransactionType.Income, Amount = 3500, Payee = "Employer Inc.", Description = "April paycheck", Date = today.AddDays(-15) };
        var t2 = new Transaction { AccountId = checking.Id, Type = TransactionType.Expense, Amount = 1500, Payee = "Landlord", Description = "April rent", Date = today.AddDays(-10) };
        var t3 = new Transaction { AccountId = checking.Id, Type = TransactionType.Expense, Amount = 87.45m, Payee = "Whole Foods", Description = "Weekly groceries", Date = today.AddDays(-5) };
        var t4 = new Transaction { AccountId = checking.Id, Type = TransactionType.Expense, Amount = 45.00m, Payee = "Netflix + Spotify", Date = today.AddDays(-3) };
        db.Transactions.AddRange(t1, t2, t3, t4);
        db.SaveChanges();

        db.TransactionAllocations.AddRange(
            new TransactionAllocation { TransactionId = t1.Id, EnvelopeId = groceries.Id, Amount = 600, Note = "Grocery budget" },
            new TransactionAllocation { TransactionId = t1.Id, EnvelopeId = rent.Id, Amount = 1500, Note = "Rent budget" },
            new TransactionAllocation { TransactionId = t1.Id, EnvelopeId = utilities.Id, Amount = 200, Note = "Utilities budget" },
            new TransactionAllocation { TransactionId = t1.Id, EnvelopeId = entertainment.Id, Amount = 150, Note = "Fun money" },
            new TransactionAllocation { TransactionId = t2.Id, EnvelopeId = rent.Id, Amount = 1500 },
            new TransactionAllocation { TransactionId = t3.Id, EnvelopeId = groceries.Id, Amount = 87.45m },
            new TransactionAllocation { TransactionId = t4.Id, EnvelopeId = entertainment.Id, Amount = 45.00m }
        );
        db.SaveChanges();
    }
}
