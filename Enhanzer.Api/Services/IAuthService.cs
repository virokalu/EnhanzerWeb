using Enhanzer.Api.Models.DTOs;

namespace Enhanzer.Api.Services;

public interface IAuthService
{
    Task<LoginResponseDto?> LoginAsync(LoginRequestDto request);
}