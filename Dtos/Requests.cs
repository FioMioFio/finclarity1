using System.ComponentModel.DataAnnotations;

namespace FinanceTrackerBackend.Dtos;

public record RegisterRequest(
    [Required, EmailAddress] string Email,
    [Required, MinLength(6)] string Password,
    string Currency); // <-- Валюта успешно добавлена в регистрацию

public record LoginRequest(
    [Required, EmailAddress] string Email,
    [Required] string Password);

public record CreateTransactionDto(
    [Required] decimal Amount,
    [Required] DateTime Date,
    string Description,
    [Required] bool IsIncome,
    [Required] Guid CategoryId);