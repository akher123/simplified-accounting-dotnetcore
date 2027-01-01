using System.ComponentModel.DataAnnotations;

namespace EchoLogyxErp.Accounting.WebAPI.Models.Requests.MasterData;

public class CreateUserRequest
{
    [Required(ErrorMessage = "userName is required.")]
    [StringLength(100)]
    public string UserName { get; set; } = string.Empty;

    [Required(ErrorMessage = "displayName is required.")]
    [StringLength(200)]
    public string DisplayName { get; set; } = string.Empty;

    [EmailAddress]
    [StringLength(200)]
    // Optional. Send null, not "", to leave it out.
    public string? Email { get; set; }

    [Required(ErrorMessage = "password is required.")]
    [StringLength(200, MinimumLength = 6)]
    public string Password { get; set; } = string.Empty;

    [Range(1, long.MaxValue, ErrorMessage = "roleId is required.")]
    public long RoleId { get; set; }

    public long CompanyId { get; set; }

    public bool IsActive { get; set; } = true;
}