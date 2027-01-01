using System.Security.Claims;
using EchoLogyxErp.Accounting.Data.Repository;
using EchoLogyxErp.Accounting.Shared.Constent;

namespace EchoLogyxErp.Accounting.WebAPI.Security;

public interface ISessionValidator
{
    Task<bool> IsCurrentAsync(ClaimsPrincipal principal, CancellationToken cancellationToken);
}

/// <summary>
/// A token lasts for hours, so each request checks that its user is still what the token says.
/// </summary>
public sealed class SessionValidator(IUserRepository users) : ISessionValidator
{
    public async Task<bool> IsCurrentAsync(ClaimsPrincipal principal, CancellationToken cancellationToken)
    {
        if (!long.TryParse(principal.FindFirstValue(ApplicationConstants.UserID), out long userId))
        {
            return false;
        }

        var user = await users.GetUserByIdAsync(userId, cancellationToken);

        return user is { IsActive: true }
            && user.CompanyId.ToString() == principal.FindFirstValue(ApplicationConstants.CompanyId)
            && (user.RoleCode ?? string.Empty) == (principal.FindFirstValue(ClaimTypes.Role) ?? string.Empty);
    }
}
