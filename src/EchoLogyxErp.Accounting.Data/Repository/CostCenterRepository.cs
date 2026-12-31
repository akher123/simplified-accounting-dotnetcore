using System.Collections.Generic;
using System.Data;
using System.Threading;
using System.Threading.Tasks;
using Dapper;
using EchoLogyxErp.Accounting.Data.Context;
using EchoLogyxErp.Accounting.Data.Entities;

namespace EchoLogyxErp.Accounting.Data.Repository
{
    public interface ICostCenterRepository
    {
        Task<IEnumerable<CostCenterListItem>> GetCostCentersAsync(long companyId, CancellationToken cancellationToken = default);

        Task<CostCenter> GetCostCenterByIdAsync(long costCenterId, CancellationToken cancellationToken = default);

        Task<long> CreateCostCenterAsync(CostCenter costCenter, CancellationToken cancellationToken = default);

        Task<bool> UpdateCostCenterAsync(CostCenter costCenter, CancellationToken cancellationToken = default);

        Task<bool> DeleteCostCenterAsync(long costCenterId, CancellationToken cancellationToken = default);
    }

    public class CostCenterRepository : ICostCenterRepository
    {
        private readonly IApplicationDbContext _dbContext;

        public CostCenterRepository(IApplicationDbContext dbContext)
        {
            _dbContext = dbContext;
        }

        public async Task<IEnumerable<CostCenterListItem>> GetCostCentersAsync(long companyId, CancellationToken cancellationToken = default)
        {
            var connection = await _dbContext.GetOpenConnectionAsync(cancellationToken);
            return await connection.QueryAsync<CostCenterListItem>(
                CostCenterStoredProcedures.GetCostCenters,
                new { CompanyId = companyId },
                commandType: CommandType.StoredProcedure);
        }

        public async Task<CostCenter> GetCostCenterByIdAsync(long costCenterId, CancellationToken cancellationToken = default)
        {
            var connection = await _dbContext.GetOpenConnectionAsync(cancellationToken);
            return await connection.QueryFirstOrDefaultAsync<CostCenter>(
                CostCenterStoredProcedures.GetCostCenterById,
                new { CostCenterId = costCenterId },
                commandType: CommandType.StoredProcedure);
        }

        public async Task<long> CreateCostCenterAsync(CostCenter costCenter, CancellationToken cancellationToken = default)
        {
            var connection = await _dbContext.GetOpenConnectionAsync(cancellationToken);
            var parameters = new DynamicParameters();
            parameters.Add("@CompanyId", costCenter.CompanyId);
            parameters.Add("@CostCenterGroupId", costCenter.CostCenterGroupId);
            parameters.Add("@CostCenterName", costCenter.CostCenterName);
            parameters.Add("@Remarks", costCenter.Remarks);
            parameters.Add("@CostCenterId", dbType: DbType.Int64, direction: ParameterDirection.Output);

            await connection.ExecuteAsync(
                CostCenterStoredProcedures.CreateCostCenter,
                parameters,
                commandType: CommandType.StoredProcedure);

            return parameters.Get<long>("@CostCenterId");
        }

        public async Task<bool> UpdateCostCenterAsync(CostCenter costCenter, CancellationToken cancellationToken = default)
        {
            var connection = await _dbContext.GetOpenConnectionAsync(cancellationToken);
            var parameters = new DynamicParameters();
            parameters.Add("@CostCenterId", costCenter.CostCenterId);
            parameters.Add("@CompanyId", costCenter.CompanyId);
            parameters.Add("@CostCenterGroupId", costCenter.CostCenterGroupId);
            parameters.Add("@CostCenterName", costCenter.CostCenterName);
            parameters.Add("@Remarks", costCenter.Remarks);
            parameters.Add("@Success", dbType: DbType.Boolean, direction: ParameterDirection.Output);

            await connection.ExecuteAsync(
                CostCenterStoredProcedures.UpdateCostCenter,
                parameters,
                commandType: CommandType.StoredProcedure);

            return parameters.Get<bool>("@Success");
        }

        public async Task<bool> DeleteCostCenterAsync(long costCenterId, CancellationToken cancellationToken = default)
        {
            var connection = await _dbContext.GetOpenConnectionAsync(cancellationToken);
            var parameters = new DynamicParameters();
            parameters.Add("@CostCenterId", costCenterId);
            parameters.Add("@Success", dbType: DbType.Boolean, direction: ParameterDirection.Output);

            await connection.ExecuteAsync(
                CostCenterStoredProcedures.DeleteCostCenter,
                parameters,
                commandType: CommandType.StoredProcedure);

            return parameters.Get<bool>("@Success");
        }
    }
}