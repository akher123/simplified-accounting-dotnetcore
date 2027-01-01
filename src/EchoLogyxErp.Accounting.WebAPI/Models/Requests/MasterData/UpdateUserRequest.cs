using System.ComponentModel.DataAnnotations;

namespace EchoLogyxErp.Accounting.WebAPI.Models.Requests.MasterData;

public class UpdateUserRequest : IValidatableObject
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

    [Range(1, long.MaxValue, ErrorMessage = "roleId is required.")]
    public long RoleId { get; set; }

    [Range(1, long.MaxValue, ErrorMessage = "companyId is required.")]
    public long CompanyId { get; set; }

    public bool IsActive { get; set; } = true;

    public bool ChangePassword { get; set; }

    [StringLength(200, MinimumLength = 6)]
    // Only read when ChangePassword is true.
    public string? Password { get; set; }

    public IEnumerable<ValidationResult> Validate(ValidationContext validationContext)
    {
        if (ChangePassword && string.IsNullOrWhiteSpace(Password))
        {
            yield return new ValidationResult(
                "password is required when changePassword is true.",
                [nameof(Password)]);
        }
    }
}