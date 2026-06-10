using System.Security.Claims;
using FinanceTrackerBackend.Data;
using FinanceTrackerBackend.Entities;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace FinanceTrackerBackend.Controllers;

[Authorize]
[ApiController]
[Route("api/[controller]")]
public class CategoriesController : ControllerBase
{
    private readonly AppDbContext _context;
    public CategoriesController(AppDbContext context) => _context = context;

    [HttpGet]
    public async Task<IActionResult> GetAll()
    {
        var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
        if (userIdClaim == null) return Unauthorized();
        var userGuid = Guid.Parse(userIdClaim);

        var categories = await _context.Categories.Where(c => c.UserId == userGuid).ToListAsync();

        if (!categories.Any())
        {
            var defaultCategories = new List<Category>
            {
                new Category { Name = "Продукты", IsIncome = false, UserId = userGuid },
                new Category { Name = "Транспорт", IsIncome = false, UserId = userGuid },
                new Category { Name = "Жилье", IsIncome = false, UserId = userGuid },
                new Category { Name = "Доходы/Инвестиции", IsIncome = true, UserId = userGuid }
            };
            await _context.Categories.AddRangeAsync(defaultCategories);
            await _context.SaveChangesAsync();
            categories = defaultCategories;
        }

        return Ok(categories);
    }
}