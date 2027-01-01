using EchoLogyxErp.Accounting.Service.Security;

namespace EchoLogyxErp.Accounting.Service.Services;

public interface IAuthService
{
    Task<AuthResult> TryLoginAsync(string userName, string password, CancellationToken cancellationToken = default);

    Task ChangePasswordAsync(long userId, string currentPassword, string newPassword, CancellationToken cancellationToken = default);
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

    public async Task ChangePasswordAsync(long userId, string currentPassword, string newPassword, CancellationToken cancellationToken = default)
    {
        if (string.IsNullOrEmpty(currentPassword))
        {
            throw new ArgumentException("Current password is required.");
        }

        if (string.IsNullOrWhiteSpace(newPassword) || newPassword.Length is < 8 or > 200)
        {
            throw new ArgumentException("The new password must have 8 to 200 characters.");
        }

        // Only the lookup by name returns the password hash.
        var user = await userRepository.GetUserByIdAsync(userId, cancellationToken);
        var login = user == null ? null : await userRepository.GetUserByUserNameAsync(user.UserName, cancellationToken);
        if (login == null || !PasswordHasher.Verify(currentPassword, login.PasswordHash))
        {
            throw new ArgumentException("The current password is wrong.");
        }

        await userRepository.UpdatePasswordAsync(userId, PasswordHasher.Hash(newPassword), cancellationToken);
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