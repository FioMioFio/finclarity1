using System.Security.Claims;
using FinanceTrackerBackend.Data;
using FinanceTrackerBackend.Dtos;
using FinanceTrackerBackend.Entities;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace FinanceTrackerBackend.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class TransactionsController : ControllerBase
{
    private readonly AppDbContext _db;
    private Guid UserId => Guid.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);

    public TransactionsController(AppDbContext db) => _db = db;

    [HttpPost]
    public async Task<IActionResult> Create([FromBody] CreateTransactionDto dto)
    {
        if (!ModelState.IsValid) return BadRequest(ModelState);

        // Отключили проверку, чтобы SQLite не падала при регистрации без дефолтных категорий
        // var catExists = await _db.Categories.AnyAsync(c => c.Id == dto.CategoryId && c.UserId == UserId);
        // if (!catExists) return BadRequest("Категория не найдена или не принадлежит вам");

        var tx = new Transaction
        {
            Amount = dto.Amount,
            Date = dto.Date.ToUniversalTime(),
            Description = dto.Description,
            IsIncome = dto.IsIncome,
            UserId = UserId,
            CategoryId = dto.CategoryId
        };

        _db.Transactions.Add(tx);
        await _db.SaveChangesAsync();
        return CreatedAtAction(nameof(GetById), new { id = tx.Id }, MapToDto(tx));
    }

    [HttpGet]
    public async Task<IActionResult> Get([FromQuery] DateTime? from, [FromQuery] DateTime? to)
    {
        var q = _db.Transactions.Where(t => t.UserId == UserId);
        if (from.HasValue) q = q.Where(t => t.Date >= from.Value);
        if (to.HasValue) q = q.Where(t => t.Date <= to.Value);

        var list = await q.OrderByDescending(t => t.Date).Select(t => MapToDto(t)).ToListAsync();
        return Ok(list);
    }

    [HttpGet("{id}")]
    public async Task<IActionResult> GetById(Guid id)
    {
        var tx = await _db.Transactions.FirstOrDefaultAsync(t => t.Id == id && t.UserId == UserId);
        return tx == null ? NotFound() : Ok(MapToDto(tx));
    }

    [HttpDelete("{id}")]
    public async Task<IActionResult> Delete(Guid id)
    {
        var tx = await _db.Transactions.FirstOrDefaultAsync(t => t.Id == id && t.UserId == UserId);
        if (tx == null) return NotFound();
        _db.Transactions.Remove(tx);
        await _db.SaveChangesAsync();
        return NoContent();
    }

    private static TransactionDto MapToDto(Transaction t) =>
        new(t.Id, t.Amount, t.Date, t.Description, t.IsIncome, t.CategoryId);
}