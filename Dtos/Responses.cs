namespace FinanceTrackerBackend.Dtos;

public record AuthResponse(string Token);

public record TransactionDto(
    Guid Id, decimal Amount, DateTime Date, string Description, bool IsIncome, Guid CategoryId);

public record MonthlyAnalyticsDto(
    DateTime Month, decimal Income, decimal Expense, decimal Balance);

// ИСПРАВЛЕНО: Добавили string ModelUsed в конец
public record PredictionDto(
    string CategoryName, decimal Last6MonthsAvg, decimal NextMonthForecast, string ModelUsed);