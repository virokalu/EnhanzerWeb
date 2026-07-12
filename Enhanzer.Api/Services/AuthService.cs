using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using System.Text.Json;
using Enhanzer.Api.Data;
using Enhanzer.Api.Models.DTOs;
using Enhanzer.Api.Models.Entities;
using Enhanzer.Api.Models.External;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;

namespace Enhanzer.Api.Services;

public class AuthService : IAuthService
{
    private readonly HttpClient _httpClient;
    private readonly AppDbContext _db;
    private readonly IConfiguration _config;

    public AuthService(HttpClient httpClient, AppDbContext db, IConfiguration config)
    {
        _httpClient = httpClient;
        _db = db;
        _config = config;
    }

    public async Task<LoginResponseDto?> LoginAsync(LoginRequestDto request)
    {
        var payload = new
        {
            API_Action = "GetLoginData",
            Device_Id = "D001",
            Sync_Time = "",
            Company_Code = request.Email,
            API_Body = new
            {
                Username = request.Email,
                Pw = request.Password
            }
        };

        var json = JsonSerializer.Serialize(payload);
        var content = new StringContent(json, Encoding.UTF8, "application/json");
        var response = await _httpClient.PostAsync(
            "https://ez-staging-api.azurewebsites.net/api/External_Api/POS_Api/Invoke",
            content);

        if (!response.IsSuccessStatusCode) return null;

        var apiResponse = await response.Content
            .ReadFromJsonAsync<EnhanzerApiResponse>();

        var rawJson = await response.Content.ReadAsStringAsync();

        if (apiResponse?.Status_Code != 200) return null;
        if (apiResponse.Response_Body is null || apiResponse.Response_Body.Count == 0) 
            return null;

        var userData = apiResponse.Response_Body[0];
        var locations = userData.User_Locations;

        if (locations.Count == 0) return null;

        var existing = await _db.Location_Details.ToListAsync();
        _db.Location_Details.RemoveRange(existing);

        var entities = locations.Select(l => new LocationDetail
        {
            Location_Code = l.Location_Code,
            Location_Name = l.Location_Name
        }).ToList();

        await _db.Location_Details.AddRangeAsync(entities);
        await _db.SaveChangesAsync();

        var token = GenerateJwtToken(request.Email);

        return new LoginResponseDto
        {
            Token = token,
            UserName = userData.Email,
            Locations = locations.Select(l => new LocationDto
            {
                Location_Code = l.Location_Code,
                Location_Name = l.Location_Name
            }).ToList()
        };
    }

    private string GenerateJwtToken(string email)
    {
        var jwtKey = _config["Jwt:Key"] 
            ?? throw new InvalidOperationException("JWT Key not configured");
        
        var key = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(jwtKey));
        var creds = new SigningCredentials(key, SecurityAlgorithms.HmacSha256);

        var token = new JwtSecurityToken(
            issuer: _config["Jwt:Issuer"],
            audience: _config["Jwt:Audience"],
            claims: [new Claim(ClaimTypes.Email, email)],
            expires: DateTime.UtcNow.AddHours(8),
            signingCredentials: creds);

        return new JwtSecurityTokenHandler().WriteToken(token);
    }
}