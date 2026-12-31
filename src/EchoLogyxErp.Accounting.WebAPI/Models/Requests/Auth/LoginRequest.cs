using System.ComponentModel.DataAnnotations;

namespace EchoLogyxErp.Accounting.WebAPI.Models.Requests.Auth;

public class LoginRequest
{
    [Required(ErrorMessage = "userName is required.")]
    [StringLength(100)]
    public string UserName { get; set; } = string.Empty;

    [Required(ErrorMessage = "password is required.")]
    [StringLength(200)]
    public string Password { get; set; } = string.Empty;
}