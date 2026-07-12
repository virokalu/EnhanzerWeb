namespace Enhanzer.Api.Models.External;

public class EnhanzerApiResponse
{
    public int Status_Code { get; set; }
    public string Message { get; set; } = string.Empty;
    public List<ResponseBody> Response_Body { get; set; } = [];
}

public class ResponseBody
{
    public string User_Code { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public string Doc_Msg { get; set; } = string.Empty;
    public List<UserLocation> User_Locations { get; set; } = [];
}

public class UserLocation
{
    public string Location_Code { get; set; } = string.Empty;
    public string Location_Name { get; set; } = string.Empty;
}