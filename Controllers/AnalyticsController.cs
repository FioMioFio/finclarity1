using System.Security.Claims;
using FinanceTrackerBackend.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace FinanceTrackerBackend.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class AnalyticsController : ControllerBase
{
    // ИСПРАВЛЕНИЕ: заменили IAnalyticsService на AnalyticsService
    private readonly AnalyticsService _svc;
    private Guid UserId => Guid.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);

    // ИСПРАВЛЕНИЕ: в конструкторе теперь тоже обычный класс
    public AnalyticsController(AnalyticsService svc) => _svc = svc;

    [HttpGet("monthly")]
    public async Task<IActionResult> Monthly([FromQuery] int year)
    {
        var data = await _svc.GetMonthlyAnalyticsAsync(UserId, year);
        return Ok(data);
    }

    [HttpGet("predictions")]
    public async Task<IActionResult> Predictions()
    {
        var data = await _svc.GetPredictionsAsync(UserId);
        return Ok(data);
    }
}