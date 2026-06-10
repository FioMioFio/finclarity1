namespace FinanceTrackerBackend.Entities;

public class Category
{
    public Guid Id { get; set; } = Guid.NewGuid();
    public string Name { get; set; } = string.Empty;
    public bool IsIncome { get; set; }

    // ВАЖНО: Знак вопроса здесь обязателен! Guid? вместо Guid
    public Guid? UserId { get; set; }
    public User? User { get; set; }

    public ICollection<Transaction> Transactions { get; set; } = new List<Transaction>();
}