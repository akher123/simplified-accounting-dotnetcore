using Dapper;
using EchoLogyxErp.Accounting.Data.Context;
using EchoLogyxErp.Accounting.Shared.Models;
using System.Data;

namespace EchoLogyxErp.Accounting.Data.Repository
{
    public interface ITrialBalanceReportRepository
    {
        Task<IEnumerable<TrialBalanceReportRow>> GetTrialBalanceReportAsync(long companyId, long userId, DateTime fromDate, DateTime toDate, CancellationToken cancellationToken = default);
    }

    public sealed class TrialBalanceReportRepository : ITrialBalanceReportRepository
    {
        private readonly IApplicationDbContext _dbContext;

        public TrialBalanceReportRepository(IApplicationDbContext dbContext)
        {
            _dbContext = dbContext;
        }

        public async Task<IEnumerable<TrialBalanceReportRow>> GetTrialBalanceReportAsync(long companyId, long userId, DateTime fromDate, DateTime toDate, CancellationToken cancellationToken = default)
        {
            var connection = await _dbContext.GetOpenConnectionAsync(cancellationToken);
            return await connection.QueryAsync<TrialBalanceReportRow>(new CommandDefinition(
                ReportStoredProcedures.GetTrialBalanceReport,
                new
                {
                    CompanyId = companyId,
                    UserId = userId,
                    FromDate = fromDate.Date,
                    ToDate = toDate.Date
                },
                commandTimeout: _dbContext.ReportCommandTimeout,
                commandType: CommandType.StoredProcedure,
                cancellationToken: cancellationToken));
        }
    }
}