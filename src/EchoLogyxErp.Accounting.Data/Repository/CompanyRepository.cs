using System.Collections.Generic;
using System.Data;
using System.Threading;
using System.Threading.Tasks;
using Dapper;
using EchoLogyxErp.Accounting.Data.Context;
using EchoLogyxErp.Accounting.Data.Entities;

namespace EchoLogyxErp.Accounting.Data.Repository
{
    public interface ICompanyRepository
    {
        Task<IEnumerable<Company>> GetCompaniesAsync(CancellationToken cancellationToken = default);

        Task<Company> GetCompanyByIdAsync(long companyId, CancellationToken cancellationToken = default);

        Task<long> CreateCompanyAsync(Company company, CancellationToken cancellationToken = default);

        Task<bool> UpdateCompanyAsync(Company company, CancellationToken cancellationToken = default);

        Task<bool> DeleteCompanyAsync(long companyId, CancellationToken cancellationToken = default);
    }

    public class CompanyRepository : ICompanyRepository
    {
        private readonly IApplicationDbContext _dbContext;

        public CompanyRepository(IApplicationDbContext dbContext)
        {
            _dbContext = dbContext;
        }

        public async Task<IEnumerable<Company>> GetCompaniesAsync(CancellationToken cancellationToken = default)
        {
            var connection = await _dbContext.GetOpenConnectionAsync(cancellationToken);
            return await connection.QueryAsync<Company>(
                CompanyStoredProcedures.GetCompanies,
                commandType: CommandType.StoredProcedure);
        }

        public async Task<Company> GetCompanyByIdAsync(long companyId, CancellationToken cancellationToken = default)
        {
            var connection = await _dbContext.GetOpenConnectionAsync(cancellationToken);
            return await connection.QueryFirstOrDefaultAsync<Company>(
                CompanyStoredProcedures.GetCompanyById,
                new { CompanyId = companyId },
                commandType: CommandType.StoredProcedure);
        }

        public async Task<long> CreateCompanyAsync(Company company, CancellationToken cancellationToken = default)
        {
            var connection = await _dbContext.GetOpenConnectionAsync(cancellationToken);
            var parameters = new DynamicParameters();
            parameters.Add("@CompanyCode", company.CompanyCode);
            parameters.Add("@CompanyName", company.CompanyName);
            parameters.Add("@Description", company.Description);
            parameters.Add("@Prefix", company.Prefix);
            parameters.Add("@Address", company.Address);
            parameters.Add("@CreatedBy", company.CreatedBy);
            parameters.Add("@CompanyId", dbType: DbType.Int64, direction: ParameterDirection.Output);

            await connection.ExecuteAsync(
                CompanyStoredProcedures.CreateCompany,
                parameters,
                commandType: CommandType.StoredProcedure);

            return parameters.Get<long>("@CompanyId");
        }

        public async Task<bool> UpdateCompanyAsync(Company company, CancellationToken cancellationToken = default)
        {
            var connection = await _dbContext.GetOpenConnectionAsync(cancellationToken);
            var parameters = new DynamicParameters();
            parameters.Add("@CompanyId", company.CompanyId);
            parameters.Add("@CompanyCode", company.CompanyCode);
            parameters.Add("@CompanyName", company.CompanyName);
            parameters.Add("@Description", company.Description);
            parameters.Add("@Prefix", company.Prefix);
            parameters.Add("@Address", company.Address);
            parameters.Add("@UpdatedBy", company.UpdatedBy);
            parameters.Add("@Success", dbType: DbType.Boolean, direction: ParameterDirection.Output);

            await connection.ExecuteAsync(
                CompanyStoredProcedures.UpdateCompany,
                parameters,
                commandType: CommandType.StoredProcedure);

            return parameters.Get<bool>("@Success");
        }

        public async Task<bool> DeleteCompanyAsync(long companyId, CancellationToken cancellationToken = default)
        {
            var connection = await _dbContext.GetOpenConnectionAsync(cancellationToken);
            var parameters = new DynamicParameters();
            parameters.Add("@CompanyId", companyId);
            parameters.Add("@Success", dbType: DbType.Boolean, direction: ParameterDirection.Output);

            await connection.ExecuteAsync(
                CompanyStoredProcedures.DeleteCompany,
                parameters,
                commandType: CommandType.StoredProcedure);

            return parameters.Get<bool>("@Success");
        }
    }
}