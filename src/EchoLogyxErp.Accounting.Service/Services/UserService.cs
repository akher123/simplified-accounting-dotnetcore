using EchoLogyxErp.Accounting.Service.Security;

namespace EchoLogyxErp.Accounting.Service.Services
{
    public interface IUserService
    {
        Task<IEnumerable<AppUser>> GetUsersAsync(bool includeInactive = false, CancellationToken cancellationToken = default);

        Task<AppUser> GetUserByIdAsync(long userId, CancellationToken cancellationToken = default);

        Task<long> CreateUserAsync(AppUser user, string plainPassword, CancellationToken cancellationToken = default);

        Task<bool> UpdateUserAsync(AppUser user, string plainPassword, bool changePassword, CancellationToken cancellationToken = default);
    }

    public class UserService : IUserService
    {
        private readonly IUserRepository _userRepository;

        public UserService(IUserRepository userRepository)
        {
            _userRepository = userRepository;
        }

        public async Task<IEnumerable<AppUser>> GetUsersAsync(bool includeInactive = false, CancellationToken cancellationToken = default)
        {
            return await _userRepository.GetUsersAsync(includeInactive, cancellationToken);
        }

        public async Task<AppUser> GetUserByIdAsync(long userId, CancellationToken cancellationToken = default)
        {
            if (userId <= 0)
            {
                throw new ArgumentOutOfRangeException(nameof(userId));
            }

            return await _userRepository.GetUserByIdAsync(userId, cancellationToken);
        }

        public async Task<long> CreateUserAsync(AppUser user, string plainPassword, CancellationToken cancellationToken = default)
        {
            ValidateUserForSave(user, isUpdate: false);
            if (string.IsNullOrWhiteSpace(plainPassword))
            {
                throw new ArgumentException("Password is required for new users.", nameof(plainPassword));
            }

            user.PasswordHash = PasswordHasher.Hash(plainPassword);
            return await _userRepository.CreateUserAsync(user, cancellationToken);
        }

        public async Task<bool> UpdateUserAsync(AppUser user, string plainPassword, bool changePassword, CancellationToken cancellationToken = default)
        {
            ValidateUserForSave(user, isUpdate: true);

            // Only an administrator can change users, and never themselves this way,
            // so one active administrator always remains.
            if (user.UserId == user.UpdatedBy)
            {
                var current = await _userRepository.GetUserByIdAsync(user.UserId, cancellationToken);
                if (!user.IsActive || user.RoleId != current?.RoleId)
                {
                    throw new ArgumentException("You cannot disable your own account or change your own role.");
                }
            }

            if (changePassword)
            {
                if (string.IsNullOrWhiteSpace(plainPassword))
                {
                    throw new ArgumentException("Password is required when resetting password.", nameof(plainPassword));
                }

                user.PasswordHash = PasswordHasher.Hash(plainPassword);
            }

            return await _userRepository.UpdateUserAsync(user, changePassword, cancellationToken);
        }

        private static void ValidateUserForSave(AppUser user, bool isUpdate)
        {
            if (user == null)
            {
                throw new ArgumentNullException(nameof(user));
            }

            if (isUpdate && user.UserId <= 0)
            {
                throw new ArgumentException("UserId is required for update.", nameof(user));
            }

            if (string.IsNullOrWhiteSpace(user.UserName))
            {
                throw new ArgumentException("UserName is required.", nameof(user));
            }

            if (string.IsNullOrWhiteSpace(user.DisplayName))
            {
                throw new ArgumentException("DisplayName is required.", nameof(user));
            }

            if (user.RoleId <= 0)
            {
                throw new ArgumentException("RoleId is required.", nameof(user));
            }

            if (user.CompanyId <= 0)
            {
                throw new ArgumentException("CompanyId is required.", nameof(user));
            }

            if (isUpdate)
            {
                if (user.UpdatedBy <= 0)
                {
                    throw new ArgumentException("UpdatedBy is required for update.", nameof(user));
                }
            }
            else if (user.CreatedBy <= 0)
            {
                throw new ArgumentException("CreatedBy is required for create.", nameof(user));
            }
        }
    }
}