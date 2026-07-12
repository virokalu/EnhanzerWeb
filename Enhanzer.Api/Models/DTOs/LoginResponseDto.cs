namespace Enhanzer.Api.Models.DTOs;

public class LoginResponseDto
{
    public string Token { get; set; } = string.Empty;
    public string UserName { get; set; } = string.Empty;
    public List<LocationDto> Locations { get; set; } = [];
}

public class LocationDto
{
    public string Location_Code { get; set; } = string.Empty;
    public string Location_Name { get; set; } = string.Empty;
}