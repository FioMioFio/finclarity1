using System.Threading.Tasks;

namespace FinanceTrackerBackend.Services;

/// <summary>
/// Интерфейс для операций аутентификации и генерации JWT токенов.
/// </summary>
public interface IAuthService
{
    /// <summary>
    /// Регистрирует нового пользователя и возвращает JWT токен.
    /// </summary>
    // ИСПРАВЛЕНИЕ: Добавили параметр string currency в конец метода
    Task<string> RegisterAsync(string email, string password, string currency);

    /// <summary>
    /// Выполняет вход пользователя и возвращает JWT токен.
    /// </summary>
    Task<string> LoginAsync(string email, string password);
}