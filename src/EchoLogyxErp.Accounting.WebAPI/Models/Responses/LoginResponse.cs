using EchoLogyxErp.Accounting.Shared.Models;

namespace EchoLogyxErp.Accounting.WebAPI.Models.Responses;

public class LoginResponse
{
    public string AccessToken { get; set; } = string.Empty;

    public string TokenType { get; set; } = "Bearer";

    public int ExpiresInMinutes { get; set; }

    public PortalUser User { get; set; }
}