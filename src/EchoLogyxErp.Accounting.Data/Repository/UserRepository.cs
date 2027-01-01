using Dapper;
using EchoLogyxErp.Accounting.Data.Context;
using EchoLogyxErp.Accounting.Data.Entities;
using System.Data;

namespace EchoLogyxErp.Accounting.Data.Repository
{
    public interface IUserRepository
    {
        Task<IEnumerable<AppUser>> GetUsersAsync(bool includeInactive = false, CancellationToken cancellationToken = default);

        Task<AppUser> GetUserByIdAsync(long userId, CancellationToken cancellationToken = default);

        Task<AppUser> GetUserByUserNameAsync(string userName, CancellationToken cancellationToken = default);

        Task<long> CreateUserAsync(AppUser user, CancellationToken cancellationToken = default);

        Task<bool> UpdateUserAsync(AppUser user, bool updatePassword, CancellationToken cancellationToken = default);

        Task UpdateLastLoginAsync(long userId, CancellationToken cancellationToken = default);

        Task UpdatePasswordAsync(long userId, string passwordHash, CancellationToken cancellationToken = default);
    }

    public class UserRepository : IUserRepository
    {
        private readonly IApplicationDbContext _dbContext;

        public UserRepository(IApplicationDbContext dbContext)
        {
            _dbContext = dbContext;
        }

        public async Task<IEnumerable<AppUser>> GetUsersAsync(bool includeInactive = false, CancellationToken cancellationToken = default)
        {
            var connection = await _dbContext.GetOpenConnectionAsync(cancellationToken);
            return await connection.QueryAsync<AppUser>(
                UserStoredProcedures.GetUsers,
                new { IncludeInactive = includeInactive },
                commandType: CommandType.StoredProcedure);
        }

        public async Task<AppUser> GetUserByIdAsync(long userId, CancellationToken cancellationToken = default)
        {
            var connection = await _dbContext.GetOpenConnectionAsync(cancellationToken);
            return await connection.QueryFirstOrDefaultAsync<AppUser>(
                UserStoredProcedures.GetUserById,
                new { UserId = userId },
                commandType: CommandType.StoredProcedure);
        }

        public async Task<AppUser> GetUserByUserNameAsync(string userName, CancellationToken cancellationToken = default)
        {
            var connection = await _dbContext.GetOpenConnectionAsync(cancellationToken);
            return await connection.QueryFirstOrDefaultAsync<AppUser>(
                UserStoredProcedures.GetUserByUserName,
                new { UserName = userName },
                commandType: CommandType.StoredProcedure);
        }

        public async Task<long> CreateUserAsync(AppUser user, CancellationToken cancellationToken = default)
        {
            var connection = await _dbContext.GetOpenConnectionAsync(cancellationToken);
            var parameters = new DynamicParameters();
            parameters.Add("@UserName", user.UserName);
            parameters.Add("@DisplayName", user.DisplayName);
            parameters.Add("@Email", user.Email);
            parameters.Add("@PasswordHash", user.PasswordHash);
            parameters.Add("@RoleId", user.RoleId);
            parameters.Add("@CompanyId", user.CompanyId);
            parameters.Add("@IsActive", user.IsActive);
            parameters.Add("@CreatedBy", user.CreatedBy);
            parameters.Add("@UserId", dbType: DbType.Int64, direction: ParameterDirection.Output);

            await connection.ExecuteAsync(
                UserStoredProcedures.CreateUser,
                parameters,
                commandType: CommandType.StoredProcedure);

            return parameters.Get<long>("@UserId");
        }

        public async Task<bool> UpdateUserAsync(AppUser user, bool updatePassword, CancellationToken cancellationToken = default)
        {
            var connection = await _dbContext.GetOpenConnectionAsync(cancellationToken);
            var parameters = new DynamicParameters();
            parameters.Add("@UserId", user.UserId);
            parameters.Add("@UserName", user.UserName);
            parameters.Add("@DisplayName", user.DisplayName);
            parameters.Add("@Email", user.Email);
            parameters.Add("@PasswordHash", user.PasswordHash);
            parameters.Add("@UpdatePassword", updatePassword);
            parameters.Add("@RoleId", user.RoleId);
            parameters.Add("@CompanyId", user.CompanyId);
            parameters.Add("@IsActive", user.IsActive);
            parameters.Add("@UpdatedBy", user.UpdatedBy);
            parameters.Add("@Success", dbType: DbType.Boolean, direction: ParameterDirection.Output);

            await connection.ExecuteAsync(
                UserStoredProcedures.UpdateUser,
                parameters,
                commandType: CommandType.StoredProcedure);

            return parameters.Get<bool>("@Success");
        }

        public async Task UpdatePasswordAsync(long userId, string passwordHash, CancellationToken cancellationToken = default)
        {
            var connection = await _dbContext.GetOpenConnectionAsync(cancellationToken);
            await connection.ExecuteAsync(
                UserStoredProcedures.UpdateUserPassword,
                new { UserId = userId, PasswordHash = passwordHash },
                commandType: CommandType.StoredProcedure);
        }

        public async Task UpdateLastLoginAsync(long userId, CancellationToken cancellationToken = default)
        {
            var connection = await _dbContext.GetOpenConnectionAsync(cancellationToken);
            await connection.ExecuteAsync(
                UserStoredProcedures.UpdateUserLastLogin,
                new { UserId = userId },
                commandType: CommandType.StoredProcedure);
        }
    }
}