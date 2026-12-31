using System.Collections.Generic;
using System.Data;
using System.Threading;
using System.Threading.Tasks;
using Dapper;
using EchoLogyxErp.Accounting.Data.Context;
using EchoLogyxErp.Accounting.Data.Entities;

namespace EchoLogyxErp.Accounting.Data.Repository
{
    public interface ICurrencyRepository
    {
        Task<IEnumerable<Currency>> GetCurrenciesAsync(long companyId, CancellationToken cancellationToken = default);

        Task<Currency> GetCurrencyByIdAsync(long currencyId, CancellationToken cancellationToken = default);

        Task<long> CreateCurrencyAsync(Currency currency, CancellationToken cancellationToken = default);

        Task<bool> UpdateCurrencyAsync(Currency currency, CancellationToken cancellationToken = default);

        Task<bool> DeleteCurrencyAsync(long currencyId, CancellationToken cancellationToken = default);
    }

    public class CurrencyRepository : ICurrencyRepository
    {
        private readonly IApplicationDbContext _dbContext;

        public CurrencyRepository(IApplicationDbContext dbContext)
        {
            _dbContext = dbContext;
        }

        public async Task<IEnumerable<Currency>> GetCurrenciesAsync(long companyId, CancellationToken cancellationToken = default)
        {
            var connection = await _dbContext.GetOpenConnectionAsync(cancellationToken);
            return await connection.QueryAsync<Currency>(
                CurrencyStoredProcedures.GetCurrencies,
                new { CompanyId = companyId },
                commandType: CommandType.StoredProcedure);
        }

        public async Task<Currency> GetCurrencyByIdAsync(long currencyId, CancellationToken cancellationToken = default)
        {
            var connection = await _dbContext.GetOpenConnectionAsync(cancellationToken);
            return await connection.QueryFirstOrDefaultAsync<Currency>(
                CurrencyStoredProcedures.GetCurrencyById,
                new { CurrencyId = currencyId },
                commandType: CommandType.StoredProcedure);
        }

        public async Task<long> CreateCurrencyAsync(Currency currency, CancellationToken cancellationToken = default)
        {
            var connection = await _dbContext.GetOpenConnectionAsync(cancellationToken);
            var parameters = new DynamicParameters();
            parameters.Add("@CompanyId", currency.CompanyId);
            parameters.Add("@CurrencyCode", currency.CurrencyCode);
            parameters.Add("@CurrencyName", currency.CurrencyName);
            parameters.Add("@ExchangeRate", currency.ExchangeRate);
            parameters.Add("@Remarks", currency.Remarks);
            parameters.Add("@CurrencyId", dbType: DbType.Int64, direction: ParameterDirection.Output);

            await connection.ExecuteAsync(
                CurrencyStoredProcedures.CreateCurrency,
                parameters,
                commandType: CommandType.StoredProcedure);

            return parameters.Get<long>("@CurrencyId");
        }

        public async Task<bool> UpdateCurrencyAsync(Currency currency, CancellationToken cancellationToken = default)
        {
            var connection = await _dbContext.GetOpenConnectionAsync(cancellationToken);
            var parameters = new DynamicParameters();
            parameters.Add("@CurrencyId", currency.CurrencyId);
            parameters.Add("@CompanyId", currency.CompanyId);
            parameters.Add("@CurrencyCode", currency.CurrencyCode);
            parameters.Add("@CurrencyName", currency.CurrencyName);
            parameters.Add("@ExchangeRate", currency.ExchangeRate);
            parameters.Add("@Remarks", currency.Remarks);
            parameters.Add("@Success", dbType: DbType.Boolean, direction: ParameterDirection.Output);

            await connection.ExecuteAsync(
                CurrencyStoredProcedures.UpdateCurrency,
                parameters,
                commandType: CommandType.StoredProcedure);

            return parameters.Get<bool>("@Success");
        }

        public async Task<bool> DeleteCurrencyAsync(long currencyId, CancellationToken cancellationToken = default)
        {
            var connection = await _dbContext.GetOpenConnectionAsync(cancellationToken);
            var parameters = new DynamicParameters();
            parameters.Add("@CurrencyId", currencyId);
            parameters.Add("@Success", dbType: DbType.Boolean, direction: ParameterDirection.Output);

            await connection.ExecuteAsync(
                CurrencyStoredProcedures.DeleteCurrency,
                parameters,
                commandType: CommandType.StoredProcedure);

            return parameters.Get<bool>("@Success");
        }
    }
}