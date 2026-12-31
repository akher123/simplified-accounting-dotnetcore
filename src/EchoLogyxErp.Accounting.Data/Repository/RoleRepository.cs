using System.Collections.Generic;
using System.Data;
using System.Threading;
using System.Threading.Tasks;
using Dapper;
using EchoLogyxErp.Accounting.Data.Context;
using EchoLogyxErp.Accounting.Data.Entities;

namespace EchoLogyxErp.Accounting.Data.Repository
{
    public interface IRoleRepository
    {
        Task<IEnumerable<Role>> GetRolesAsync(bool includeInactive = false, CancellationToken cancellationToken = default);

        Task<Role> GetRoleByIdAsync(long roleId, CancellationToken cancellationToken = default);
    }

    public class RoleRepository : IRoleRepository
    {
        private readonly IApplicationDbContext _dbContext;

        public RoleRepository(IApplicationDbContext dbContext)
        {
            _dbContext = dbContext;
        }

        public async Task<IEnumerable<Role>> GetRolesAsync(bool includeInactive = false, CancellationToken cancellationToken = default)
        {
            var connection = await _dbContext.GetOpenConnectionAsync(cancellationToken);
            return await connection.QueryAsync<Role>(
                RoleStoredProcedures.GetRoles,
                new { IncludeInactive = includeInactive },
                commandType: CommandType.StoredProcedure);
        }

        public async Task<Role> GetRoleByIdAsync(long roleId, CancellationToken cancellationToken = default)
        {
            var connection = await _dbContext.GetOpenConnectionAsync(cancellationToken);
            return await connection.QueryFirstOrDefaultAsync<Role>(
                RoleStoredProcedures.GetRoleById,
                new { RoleId = roleId },
                commandType: CommandType.StoredProcedure);
        }
    }
}