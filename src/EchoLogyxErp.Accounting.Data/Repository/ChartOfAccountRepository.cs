using System;
using System.Collections.Generic;
using System.Data;
using System.Linq;
using System.Threading;
using System.Threading.Tasks;
using Dapper;
using EchoLogyxErp.Accounting.Data.Context;
using EchoLogyxErp.Accounting.Data.Entities;

namespace EchoLogyxErp.Accounting.Data.Repository
{
    public interface IChartOfAccountRepository
    {
        Task<IEnumerable<AccountCategoryListItem>> GetCategoriesAsync(long companyId, CancellationToken cancellationToken = default);

        Task<IEnumerable<AccountClassListItem>> GetClassesAsync(long companyId, CancellationToken cancellationToken = default);

        Task<IEnumerable<AccountMainListItem>> GetMainsAsync(long companyId, CancellationToken cancellationToken = default);

        Task<IEnumerable<AccountMapListItem>> GetMapsAsync(long companyId, CancellationToken cancellationToken = default);

        Task<IEnumerable<AccountListItem>> GetAccountsAsync(long companyId, CancellationToken cancellationToken = default);

        Task<ChartOfAccountDataBundle> LoadChartOfAccountDataAsync(long companyId, CancellationToken cancellationToken = default);

        Task<IEnumerable<AccountListItem>> GetGlAccountsByAccountMainAsync(long companyId, long accountMainId, string searchText, CancellationToken cancellationToken = default);

        Task<AccountMain> GetAccountMainByIdAsync(long accountMainId, CancellationToken cancellationToken = default);

        Task<AccountMap> GetAccountMapByIdAsync(long accountMapId, CancellationToken cancellationToken = default);

        Task<AccountMap> GetAccountMapByMapCodeAsync(long companyId, string mapCode, CancellationToken cancellationToken = default);

        Task<Account> GetAccountByIdAsync(long accountId, CancellationToken cancellationToken = default);

        Task<bool> AccountMainNameExistsAsync(long companyId, string mainName, long? excludeMainId, CancellationToken cancellationToken = default);

        Task<bool> AccountMapNameExistsAsync(long companyId, string mapName, long? excludeMapId, CancellationToken cancellationToken = default);

        Task<bool> AccountNameExistsAsync(long companyId, string accountName, long? excludeAccountId, CancellationToken cancellationToken = default);

        Task<long> CreateAccountMainAsync(long companyId, long accountClassId, string mainName, CancellationToken cancellationToken = default);

        Task<long> CreateAccountMapAsync(long companyId, long accountMainId, long? parentAccountMapId, string mapName, CancellationToken cancellationToken = default);

        Task<CreateAccountResult> CreateAccountAsync(long companyId, long accountMapId, string accountName, CancellationToken cancellationToken = default);

        Task<bool> UpdateAccountMainAsync(long accountMainId, long companyId, string mainName, CancellationToken cancellationToken = default);

        Task<bool> UpdateAccountMapAsync(long accountMapId, long companyId, string mapName, CancellationToken cancellationToken = default);

        Task<bool> UpdateAccountAsync(long accountId, long companyId, string accountName, CancellationToken cancellationToken = default);

        Task<bool> AccountHasVoucherLinesAsync(long accountId, CancellationToken cancellationToken = default);

        Task<bool> DeleteAccountAsync(long accountId, long companyId, CancellationToken cancellationToken = default);
    }

    public class ChartOfAccountRepository : IChartOfAccountRepository
    {
        private readonly IApplicationDbContext _dbContext;

        public ChartOfAccountRepository(IApplicationDbContext dbContext)
        {
            _dbContext = dbContext;
        }

        public async Task<IEnumerable<AccountCategoryListItem>> GetCategoriesAsync(long companyId, CancellationToken cancellationToken = default)
        {
            var connection = await _dbContext.GetOpenConnectionAsync(cancellationToken);
            return await connection.QueryAsync<AccountCategoryListItem>(
                ChartOfAccountStoredProcedures.GetAccountCategories,
                new { CompanyId = companyId },
                commandType: CommandType.StoredProcedure);
        }

        public async Task<IEnumerable<AccountClassListItem>> GetClassesAsync(long companyId, CancellationToken cancellationToken = default)
        {
            var connection = await _dbContext.GetOpenConnectionAsync(cancellationToken);
            return await connection.QueryAsync<AccountClassListItem>(
                ChartOfAccountStoredProcedures.GetAccountClasses,
                new { CompanyId = companyId },
                commandType: CommandType.StoredProcedure);
        }

        public async Task<IEnumerable<AccountMainListItem>> GetMainsAsync(long companyId, CancellationToken cancellationToken = default)
        {
            var connection = await _dbContext.GetOpenConnectionAsync(cancellationToken);
            return await connection.QueryAsync<AccountMainListItem>(
                ChartOfAccountStoredProcedures.GetAccountMains,
                new { CompanyId = companyId },
                commandType: CommandType.StoredProcedure);
        }

        public async Task<IEnumerable<AccountMapListItem>> GetMapsAsync(long companyId, CancellationToken cancellationToken = default)
        {
            var connection = await _dbContext.GetOpenConnectionAsync(cancellationToken);
            return await connection.QueryAsync<AccountMapListItem>(
                ChartOfAccountStoredProcedures.GetAccountMaps,
                new { CompanyId = companyId },
                commandType: CommandType.StoredProcedure);
        }

        public async Task<IEnumerable<AccountListItem>> GetAccountsAsync(long companyId, CancellationToken cancellationToken = default)
        {
            var connection = await _dbContext.GetOpenConnectionAsync(cancellationToken);
            return await connection.QueryAsync<AccountListItem>(
                ChartOfAccountStoredProcedures.GetAccounts,
                new { CompanyId = companyId },
                commandType: CommandType.StoredProcedure);
        }

        public async Task<ChartOfAccountDataBundle> LoadChartOfAccountDataAsync(long companyId, CancellationToken cancellationToken = default)
        {
            const string batch = @"
            EXEC " + ChartOfAccountStoredProcedures.GetAccountCategories + @" @CompanyId;
            EXEC " + ChartOfAccountStoredProcedures.GetAccountClasses + @" @CompanyId;
            EXEC " + ChartOfAccountStoredProcedures.GetAccountMains + @" @CompanyId;
            EXEC " + ChartOfAccountStoredProcedures.GetAccountMaps + @" @CompanyId;
            EXEC " + ChartOfAccountStoredProcedures.GetAccounts + @" @CompanyId;";

            var connection = await _dbContext.GetOpenConnectionAsync(cancellationToken);
            var command = new CommandDefinition(
                batch,
                new { CompanyId = companyId },
                commandTimeout: _dbContext.DefaultCommandTimeout,
                cancellationToken: cancellationToken);
            using (var multi = await connection.QueryMultipleAsync(command))
            {
                cancellationToken.ThrowIfCancellationRequested();
                var categories = (await multi.ReadAsync<AccountCategoryListItem>()).AsList();
                cancellationToken.ThrowIfCancellationRequested();
                var classes = (await multi.ReadAsync<AccountClassListItem>()).AsList();
                cancellationToken.ThrowIfCancellationRequested();
                var mains = (await multi.ReadAsync<AccountMainListItem>()).AsList();
                cancellationToken.ThrowIfCancellationRequested();
                var maps = (await multi.ReadAsync<AccountMapListItem>()).AsList();
                cancellationToken.ThrowIfCancellationRequested();
                var accounts = (await multi.ReadAsync<AccountListItem>()).AsList();

                return new ChartOfAccountDataBundle
                {
                    Categories = categories,
                    Classes = classes,
                    Mains = mains,
                    Maps = maps,
                    Accounts = accounts
                };
            }
        }

        public async Task<IEnumerable<AccountListItem>> GetGlAccountsByAccountMainAsync(long companyId, long accountMainId, string searchText, CancellationToken cancellationToken = default)
        {
            var connection = await _dbContext.GetOpenConnectionAsync(cancellationToken);
            return await connection.QueryAsync<AccountListItem>(
                ChartOfAccountStoredProcedures.GetGlAccountsByAccountMain,
                new
                {
                    CompanyId = companyId,
                    AccountMainId = accountMainId,
                    SearchText = string.IsNullOrWhiteSpace(searchText) ? null : searchText.Trim()
                },
                commandType: CommandType.StoredProcedure);
        }

        public async Task<AccountMain> GetAccountMainByIdAsync(long accountMainId, CancellationToken cancellationToken = default)
        {
            var connection = await _dbContext.GetOpenConnectionAsync(cancellationToken);
            return await connection.QueryFirstOrDefaultAsync<AccountMain>(
                ChartOfAccountStoredProcedures.GetAccountMainById,
                new { AccountMainId = accountMainId },
                commandType: CommandType.StoredProcedure);
        }

        public async Task<AccountMap> GetAccountMapByIdAsync(long accountMapId, CancellationToken cancellationToken = default)
        {
            var connection = await _dbContext.GetOpenConnectionAsync(cancellationToken);
            return await connection.QueryFirstOrDefaultAsync<AccountMap>(
                ChartOfAccountStoredProcedures.GetAccountMapById,
                new { AccountMapId = accountMapId },
                commandType: CommandType.StoredProcedure);
        }

        public async Task<AccountMap> GetAccountMapByMapCodeAsync(long companyId, string mapCode, CancellationToken cancellationToken = default)
        {
            var connection = await _dbContext.GetOpenConnectionAsync(cancellationToken);
            return await connection.QueryFirstOrDefaultAsync<AccountMap>(
                ChartOfAccountStoredProcedures.GetAccountMapByMapCode,
                new { CompanyId = companyId, MapCode = mapCode },
                commandType: CommandType.StoredProcedure);
        }

        public async Task<Account> GetAccountByIdAsync(long accountId, CancellationToken cancellationToken = default)
        {
            var connection = await _dbContext.GetOpenConnectionAsync(cancellationToken);
            return await connection.QueryFirstOrDefaultAsync<Account>(
                ChartOfAccountStoredProcedures.GetAccountById,
                new { AccountId = accountId },
                commandType: CommandType.StoredProcedure);
        }

        public async Task<bool> AccountMainNameExistsAsync(long companyId, string mainName, long? excludeMainId, CancellationToken cancellationToken = default)
        {
            var connection = await _dbContext.GetOpenConnectionAsync(cancellationToken);
            return await connection.ExecuteScalarAsync<bool>(
                ChartOfAccountStoredProcedures.AccountMainNameExists,
                new { CompanyId = companyId, MainName = mainName, ExcludeMainId = excludeMainId },
                commandType: CommandType.StoredProcedure);
        }

        public async Task<bool> AccountMapNameExistsAsync(long companyId, string mapName, long? excludeMapId, CancellationToken cancellationToken = default)
        {
            var connection = await _dbContext.GetOpenConnectionAsync(cancellationToken);
            return await connection.ExecuteScalarAsync<bool>(
                ChartOfAccountStoredProcedures.AccountMapNameExists,
                new { CompanyId = companyId, MapName = mapName, ExcludeMapId = excludeMapId },
                commandType: CommandType.StoredProcedure);
        }

        public async Task<bool> AccountNameExistsAsync(long companyId, string accountName, long? excludeAccountId, CancellationToken cancellationToken = default)
        {
            var connection = await _dbContext.GetOpenConnectionAsync(cancellationToken);
            return await connection.ExecuteScalarAsync<bool>(
                ChartOfAccountStoredProcedures.AccountNameExists,
                new { CompanyId = companyId, AccountName = accountName, ExcludeAccountId = excludeAccountId },
                commandType: CommandType.StoredProcedure);
        }

        public async Task<long> CreateAccountMainAsync(long companyId, long accountClassId, string mainName, CancellationToken cancellationToken = default)
        {
            var connection = await _dbContext.GetOpenConnectionAsync(cancellationToken);
            var parameters = new DynamicParameters();
            parameters.Add("@CompanyId", companyId);
            parameters.Add("@AccountClassId", accountClassId);
            parameters.Add("@MainName", mainName);
            parameters.Add("@AccountMainId", dbType: DbType.Int64, direction: ParameterDirection.Output);

            await connection.ExecuteAsync(
                ChartOfAccountStoredProcedures.CreateAccountMain,
                parameters,
                commandType: CommandType.StoredProcedure);

            return parameters.Get<long>("@AccountMainId");
        }

        public async Task<long> CreateAccountMapAsync(long companyId, long accountMainId, long? parentAccountMapId, string mapName, CancellationToken cancellationToken = default)
        {
            var connection = await _dbContext.GetOpenConnectionAsync(cancellationToken);
            var parameters = new DynamicParameters();
            parameters.Add("@CompanyId", companyId);
            parameters.Add("@AccountMainId", accountMainId);
            parameters.Add(
                "@ParentAccountMapId",
                parentAccountMapId.HasValue ? (object)parentAccountMapId.Value : DBNull.Value,
                DbType.Int64);
            parameters.Add("@MapName", mapName);
            parameters.Add("@AccountMapId", dbType: DbType.Int64, direction: ParameterDirection.Output);

            await connection.ExecuteAsync(
                ChartOfAccountStoredProcedures.CreateAccountMap,
                parameters,
                commandType: CommandType.StoredProcedure);

            return parameters.Get<long>("@AccountMapId");
        }

        public async Task<CreateAccountResult> CreateAccountAsync(long companyId, long accountMapId, string accountName, CancellationToken cancellationToken = default)
        {
            var connection = await _dbContext.GetOpenConnectionAsync(cancellationToken);
            var parameters = new DynamicParameters();
            parameters.Add("@CompanyId", companyId);
            parameters.Add("@AccountMapId", accountMapId);
            parameters.Add("@AccountName", accountName);
            parameters.Add("@AccountId", dbType: DbType.Int64, direction: ParameterDirection.Output);
            parameters.Add("@ErrorMessage", dbType: DbType.String, size: 500, direction: ParameterDirection.Output);

            await connection.ExecuteAsync(
                ChartOfAccountStoredProcedures.CreateAccount,
                parameters,
                commandType: CommandType.StoredProcedure);

            return new CreateAccountResult
            {
                AccountId = parameters.Get<long>("@AccountId"),
                ErrorMessage = parameters.Get<string>("@ErrorMessage")
            };
        }

        public async Task<bool> UpdateAccountMainAsync(long accountMainId, long companyId, string mainName, CancellationToken cancellationToken = default)
        {
            var connection = await _dbContext.GetOpenConnectionAsync(cancellationToken);
            var parameters = new DynamicParameters();
            parameters.Add("@AccountMainId", accountMainId);
            parameters.Add("@CompanyId", companyId);
            parameters.Add("@MainName", mainName);
            parameters.Add("@Success", dbType: DbType.Boolean, direction: ParameterDirection.Output);

            await connection.ExecuteAsync(
                ChartOfAccountStoredProcedures.UpdateAccountMain,
                parameters,
                commandType: CommandType.StoredProcedure);

            return parameters.Get<bool>("@Success");
        }

        public async Task<bool> UpdateAccountMapAsync(long accountMapId, long companyId, string mapName, CancellationToken cancellationToken = default)
        {
            var connection = await _dbContext.GetOpenConnectionAsync(cancellationToken);
            var parameters = new DynamicParameters();
            parameters.Add("@AccountMapId", accountMapId);
            parameters.Add("@CompanyId", companyId);
            parameters.Add("@MapName", mapName);
            parameters.Add("@Success", dbType: DbType.Boolean, direction: ParameterDirection.Output);

            await connection.ExecuteAsync(
                ChartOfAccountStoredProcedures.UpdateAccountMap,
                parameters,
                commandType: CommandType.StoredProcedure);

            return parameters.Get<bool>("@Success");
        }

        public async Task<bool> UpdateAccountAsync(long accountId, long companyId, string accountName, CancellationToken cancellationToken = default)
        {
            var connection = await _dbContext.GetOpenConnectionAsync(cancellationToken);
            var parameters = new DynamicParameters();
            parameters.Add("@AccountId", accountId);
            parameters.Add("@CompanyId", companyId);
            parameters.Add("@AccountName", accountName);
            parameters.Add("@Success", dbType: DbType.Boolean, direction: ParameterDirection.Output);

            await connection.ExecuteAsync(
                ChartOfAccountStoredProcedures.UpdateAccount,
                parameters,
                commandType: CommandType.StoredProcedure);

            return parameters.Get<bool>("@Success");
        }

        public async Task<bool> AccountHasVoucherLinesAsync(long accountId, CancellationToken cancellationToken = default)
        {
            var connection = await _dbContext.GetOpenConnectionAsync(cancellationToken);
            return await connection.ExecuteScalarAsync<bool>(
                ChartOfAccountStoredProcedures.AccountHasVoucherLines,
                new { AccountId = accountId },
                commandType: CommandType.StoredProcedure);
        }

        public async Task<bool> DeleteAccountAsync(long accountId, long companyId, CancellationToken cancellationToken = default)
        {
            var connection = await _dbContext.GetOpenConnectionAsync(cancellationToken);
            var parameters = new DynamicParameters();
            parameters.Add("@AccountId", accountId);
            parameters.Add("@CompanyId", companyId);
            parameters.Add("@Success", dbType: DbType.Boolean, direction: ParameterDirection.Output);

            await connection.ExecuteAsync(
                ChartOfAccountStoredProcedures.DeleteAccount,
                parameters,
                commandType: CommandType.StoredProcedure);

            return parameters.Get<bool>("@Success");
        }
    }
}