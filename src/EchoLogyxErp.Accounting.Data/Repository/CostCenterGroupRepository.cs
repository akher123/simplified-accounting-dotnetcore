using System.Collections.Generic;
using System.Data;
using System.Threading;
using System.Threading.Tasks;
using Dapper;
using EchoLogyxErp.Accounting.Data.Context;
using EchoLogyxErp.Accounting.Data.Entities;

namespace EchoLogyxErp.Accounting.Data.Repository
{
    public interface ICostCenterGroupRepository
    {
        Task<IEnumerable<CostCenterGroup>> GetCostCenterGroupsAsync(long companyId, CancellationToken cancellationToken = default);

        Task<CostCenterGroup> GetCostCenterGroupByIdAsync(long costCenterGroupId, CancellationToken cancellationToken = default);

        Task<long> CreateCostCenterGroupAsync(CostCenterGroup group, CancellationToken cancellationToken = default);

        Task<bool> UpdateCostCenterGroupAsync(CostCenterGroup group, CancellationToken cancellationToken = default);

        Task<bool> DeleteCostCenterGroupAsync(long costCenterGroupId, CancellationToken cancellationToken = default);
    }

    public class CostCenterGroupRepository : ICostCenterGroupRepository
    {
        private readonly IApplicationDbContext _dbContext;

        public CostCenterGroupRepository(IApplicationDbContext dbContext)
        {
            _dbContext = dbContext;
        }

        public async Task<IEnumerable<CostCenterGroup>> GetCostCenterGroupsAsync(long companyId, CancellationToken cancellationToken = default)
        {
            var connection = await _dbContext.GetOpenConnectionAsync(cancellationToken);
            return await connection.QueryAsync<CostCenterGroup>(
                CostCenterGroupStoredProcedures.GetCostCenterGroups,
                new { CompanyId = companyId },
                commandType: CommandType.StoredProcedure);
        }

        public async Task<CostCenterGroup> GetCostCenterGroupByIdAsync(long costCenterGroupId, CancellationToken cancellationToken = default)
        {
            var connection = await _dbContext.GetOpenConnectionAsync(cancellationToken);
            return await connection.QueryFirstOrDefaultAsync<CostCenterGroup>(
                CostCenterGroupStoredProcedures.GetCostCenterGroupById,
                new { CostCenterGroupId = costCenterGroupId },
                commandType: CommandType.StoredProcedure);
        }

        public async Task<long> CreateCostCenterGroupAsync(CostCenterGroup group, CancellationToken cancellationToken = default)
        {
            var connection = await _dbContext.GetOpenConnectionAsync(cancellationToken);
            var parameters = new DynamicParameters();
            parameters.Add("@CompanyId", group.CompanyId);
            parameters.Add("@GroupName", group.GroupName);
            parameters.Add("@Remarks", group.Remarks);
            parameters.Add("@CostCenterGroupId", dbType: DbType.Int64, direction: ParameterDirection.Output);

            await connection.ExecuteAsync(
                CostCenterGroupStoredProcedures.CreateCostCenterGroup,
                parameters,
                commandType: CommandType.StoredProcedure);

            return parameters.Get<long>("@CostCenterGroupId");
        }

        public async Task<bool> UpdateCostCenterGroupAsync(CostCenterGroup group, CancellationToken cancellationToken = default)
        {
            var connection = await _dbContext.GetOpenConnectionAsync(cancellationToken);
            var parameters = new DynamicParameters();
            parameters.Add("@CostCenterGroupId", group.CostCenterGroupId);
            parameters.Add("@CompanyId", group.CompanyId);
            parameters.Add("@GroupName", group.GroupName);
            parameters.Add("@Remarks", group.Remarks);
            parameters.Add("@Success", dbType: DbType.Boolean, direction: ParameterDirection.Output);

            await connection.ExecuteAsync(
                CostCenterGroupStoredProcedures.UpdateCostCenterGroup,
                parameters,
                commandType: CommandType.StoredProcedure);

            return parameters.Get<bool>("@Success");
        }

        public async Task<bool> DeleteCostCenterGroupAsync(long costCenterGroupId, CancellationToken cancellationToken = default)
        {
            var connection = await _dbContext.GetOpenConnectionAsync(cancellationToken);
            var parameters = new DynamicParameters();
            parameters.Add("@CostCenterGroupId", costCenterGroupId);
            parameters.Add("@Success", dbType: DbType.Boolean, direction: ParameterDirection.Output);

            await connection.ExecuteAsync(
                CostCenterGroupStoredProcedures.DeleteCostCenterGroup,
                parameters,
                commandType: CommandType.StoredProcedure);

            return parameters.Get<bool>("@Success");
        }
    }
}