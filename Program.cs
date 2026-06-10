using System.Text;
using FinanceTrackerBackend.Data;
using FinanceTrackerBackend.Services;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using Microsoft.OpenApi.Models;

var builder = WebApplication.CreateBuilder(args);

builder.Services.AddDbContext<AppDbContext>(opt =>
    opt.UseSqlite(builder.Configuration.GetConnectionString("Default")));

var jwt = builder.Configuration.GetSection("Jwt");
builder.Services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
    .AddJwtBearer(opt =>
    {
        opt.TokenValidationParameters = new TokenValidationParameters
        {
            ValidateIssuer = true,
            ValidateAudience = true,
            ValidateLifetime = true,
            ValidateIssuerSigningKey = true,
            ValidIssuer = jwt["Issuer"],
            ValidAudience = jwt["Audience"],
            IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(jwt["SecretKey"]))
        };
    });

builder.Services.AddAuthorization();
builder.Services.AddScoped<IAuthService, AuthService>();
builder.Services.AddScoped<AnalyticsService>();
builder.Services.AddControllers();
builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen(c =>
{
    c.AddSecurityDefinition("Bearer", new OpenApiSecurityScheme
    {
        Description = "Вставьте JWT токен: Bearer {token}",
        Name = "Authorization",
        In = ParameterLocation.Header,
        Type = SecuritySchemeType.Http,
        Scheme = "bearer"
    });
    c.AddSecurityRequirement(new OpenApiSecurityRequirement
    {
        { new OpenApiSecurityScheme { Reference = new OpenApiReference { Type = ReferenceType.SecurityScheme, Id = "Bearer" } }, Array.Empty<string>() }
    });
});
builder.Services.AddCors(opt => opt.AddPolicy("AllowFrontend", p =>
    p.AllowAnyOrigin().AllowAnyHeader().AllowAnyMethod()));

var app = builder.Build();

// ==========================================================
// 1. Накатываем миграции и дефолтные категории
// ==========================================================
using (var scope = app.Services.CreateScope())
{
    var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();

    // Применяем структуру базы
    db.Database.Migrate();

    // Заливаем те самые ID, которые ждет фронтенд
    if (!db.Categories.Any())
    {
        db.Categories.AddRange(
            new FinanceTrackerBackend.Entities.Category { Id = Guid.Parse("11111111-1111-1111-1111-111111111111"), Name = "Продукты", IsIncome = false, UserId = null },
            new FinanceTrackerBackend.Entities.Category { Id = Guid.Parse("22222222-2222-2222-2222-222222222222"), Name = "Транспорт", IsIncome = false, UserId = null },
            new FinanceTrackerBackend.Entities.Category { Id = Guid.Parse("33333333-3333-3333-3333-333333333333"), Name = "Жилье", IsIncome = false, UserId = null },
            new FinanceTrackerBackend.Entities.Category { Id = Guid.Parse("44444444-4444-4444-4444-444444444444"), Name = "Доходы/Инвестиции", IsIncome = true, UserId = null }
        );
        db.SaveChanges();
    }
}

// ==========================================================
// 2. Swagger работает всегда
// ==========================================================
app.UseSwagger();
app.UseSwaggerUI();

// ==========================================================
// 3. Подключаем CORS, Auth и запускаем
// ==========================================================
app.UseCors("AllowFrontend");
app.UseAuthentication();
app.UseAuthorization();
app.MapControllers();
app.Run();