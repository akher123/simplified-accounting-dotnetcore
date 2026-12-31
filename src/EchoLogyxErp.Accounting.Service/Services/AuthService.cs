using System.Threading;
using System.Threading.Tasks;
using EchoLogyxErp.Accounting.Data.Repository;
using EchoLogyxErp.Accounting.Service.Security;
using EchoLogyxErp.Accounting.Shared.Models;

namespace EchoLogyxErp.Accounting.Service.Services;

public interface IAuthService
{
    Task<AuthResult> TryLoginAsync(string userName, string password, CancellationToken cancellationToken = default);
}

public class AuthResult
{
    public bool Success { get; set; }

    public string ErrorMessage { get; set; } = string.Empty;

    public PortalUser User { get; set; }
}

public class AuthService : IAuthService
{
    private readonly IUserRepository userRepository;

    public AuthService(IUserRepository userRepository)
    {
        this.userRepository = userRepository;
    }

    public async Task<AuthResult> TryLoginAsync(
        string userName,
        string password,
        CancellationToken cancellationToken = default)
    {
        if (string.IsNullOrWhiteSpace(userName) || string.IsNullOrEmpty(password))
        {
            return new AuthResult
            {
                Success = false,
                ErrorMessage = "User name and password are required.",
            };
        }

        var user = await userRepository.GetUserByUserNameAsync(userName.Trim(), cancellationToken);
        if (user == null || !user.IsActive)
        {
            return new AuthResult
            {
                Success = false,
                ErrorMessage = "Invalid user name or password.",
            };
        }

        if (!PasswordHasher.Verify(password, user.PasswordHash))
        {
            return new AuthResult
            {
                Success = false,
                ErrorMessage = "Invalid user name or password.",
            };
        }

        if (user.CompanyId <= 0)
        {
            return new AuthResult
            {
                Success = false,
                ErrorMessage = "Your account is not assigned to a company. Contact an administrator.",
            };
        }

        await userRepository.UpdateLastLoginAsync(user.UserId, cancellationToken);

        return new AuthResult
        {
            Success = true,
            User = new PortalUser
            {
                UserId = user.UserId,
                CompanyId = user.CompanyId,
                CompanyName = user.CompanyName ?? string.Empty,
                UserName = user.UserName,
                DisplayName = user.DisplayName,
                RoleCode = user.RoleCode ?? string.Empty,
                RoleName = user.RoleName ?? string.Empty,
            },
        };
    }
}