using FinanceTrackerBackend.Data;
using FinanceTrackerBackend.Dtos;
using Microsoft.EntityFrameworkCore;

namespace FinanceTrackerBackend.Services;

public class AnalyticsService
{
    private readonly AppDbContext _db;

    public AnalyticsService(AppDbContext db)
    {
        _db = db;
    }

    public async Task<IEnumerable<MonthlyAnalyticsDto>> GetMonthlyAnalyticsAsync(Guid userId, int year)
    {
        var transactions = await _db.Transactions
            .Where(t => t.UserId == userId && t.Date.Year == year)
            .ToListAsync();

        return transactions
            .GroupBy(t => t.Date.Month)
            .Select(g => {
                var monthDateTime = new DateTime(year, g.Key, 1, 0, 0, 0, DateTimeKind.Utc);
                var income = g.Where(t => t.IsIncome).Sum(t => t.Amount);
                var expense = g.Where(t => !t.IsIncome).Sum(t => t.Amount);
                return new MonthlyAnalyticsDto(monthDateTime, income, expense, income - expense);
            })
            .OrderBy(m => m.Month)
            .ToList();
    }

    // РЕАЛИЗАЦИЯ ГЛАВЫ 1.2: Гибридный алгоритм прогнозирования
    public async Task<IEnumerable<PredictionDto>> GetPredictionsAsync(Guid userId)
    {
        var now = DateTime.UtcNow;
        var ninetyDaysAgo = now.AddDays(-90); // Согласно требованиям - ретроспектива 90 дней

        var transactions = await _db.Transactions
            .Where(t => t.UserId == userId && t.Date >= ninetyDaysAgo && !t.IsIncome)
            .ToListAsync();

        var categories = await _db.Categories
            .Where(c => c.UserId == userId)
            .ToDictionaryAsync(c => c.Id, c => c.Name);

        var predictions = new List<PredictionDto>();

        // Группируем по категориям
        var groupedByCategory = transactions.GroupBy(t => t.CategoryId);

        foreach (var group in groupedByCategory)
        {
            categories.TryGetValue(group.Key, out var catName);
            catName ??= "Неизвестно";

            // Строим временной ряд по дням (сумма трат за каждый день)
            var dailySeries = group
                .GroupBy(t => t.Date.Date)
                .OrderBy(g => g.Key)
                .Select(g => (double)g.Sum(t => t.Amount))
                .ToList();

            // Если данных слишком мало (меньше 7 дней), используем простое среднее
            if (dailySeries.Count < 7)
            {
                var avg = dailySeries.Any() ? dailySeries.Average() : 0;
                predictions.Add(new PredictionDto(catName, Math.Round((decimal)avg, 2), Math.Round((decimal)avg, 2), "Недостаточно данных (Simple Avg)"));
                continue;
            }

            // --- МАТЕМАТИЧЕСКАЯ СТАТИСТИКА ВРЕМЕННОГО РЯДА ---

            // 1. Математическое ожидание (μ)
            double mu = dailySeries.Average();

            // 2. Стандартное отклонение (σ)
            double variance = dailySeries.Sum(x => Math.Pow(x - mu, 2)) / dailySeries.Count;
            double sigma = Math.Sqrt(variance);

            // 3. Коэффициент вариации (CV)
            double cv = mu == 0 ? 0 : sigma / mu;

            // 4. Автокорреляция первого порядка (ρ1)
            double covariance = 0;
            for (int i = 1; i < dailySeries.Count; i++)
            {
                covariance += (dailySeries[i] - mu) * (dailySeries[i - 1] - mu);
            }
            double rho1 = variance == 0 ? 0 : covariance / (variance * dailySeries.Count);

            // --- КОНЕЧНЫЙ АВТОМАТ ВЫБОРА МОДЕЛИ (согласно разделу 1.2) ---

            double forecastValue = 0;
            string selectedModel = "";

            if (cv < 0.1)
            {
                // Стабильные расходы -> Наивный метод (последнее значение)
                forecastValue = dailySeries.Last();
                selectedModel = "Наивный метод (CV < 0.1)";
            }
            else if (cv >= 0.1 && cv <= 0.5 && rho1 > 0.3)
            {
                // Умеренная волатильность + структура -> Экспоненциальное сглаживание
                double alpha = 0.3; // Коэффициент сглаживания
                double s = dailySeries[0]; // s_1 = x_1
                for (int i = 1; i < dailySeries.Count; i++)
                {
                    s = alpha * dailySeries[i] + (1 - alpha) * s; // Рекуррентная форма
                }
                forecastValue = s;
                selectedModel = "Экспоненц. сглаживание (ρ1 > 0.3)";
            }
            else
            {
                // Высокая волатильность или нет структуры -> Скользящее среднее (k=7)
                int k = 7;
                forecastValue = dailySeries.Skip(Math.Max(0, dailySeries.Count - k)).Average();
                selectedModel = $"Скользящее среднее (k={k})";
            }

            // Для фронтенда мы переводим дневной прогноз в месячный масштаб (* 30)
            decimal monthlyBase = Math.Round((decimal)mu * 30m, 2);
            decimal monthlyForecast = Math.Round((decimal)forecastValue * 30m, 2);

            predictions.Add(new PredictionDto(catName, monthlyBase, monthlyForecast, selectedModel));
        }

        return predictions.OrderByDescending(p => p.NextMonthForecast).ToList();
    }
}