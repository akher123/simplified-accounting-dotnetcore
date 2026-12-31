using System;
using System.Collections.Generic;
using System.Data;
using System.Threading;
using System.Threading.Tasks;
using Dapper;
using EchoLogyxErp.Accounting.Data.Context;
using EchoLogyxErp.Accounting.Shared.Models;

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
            return await connection.QueryAsync<TrialBalanceReportRow>(
                ReportStoredProcedures.GetTrialBalanceReport,
                new
                {
                    CompanyId = companyId,
                    UserId = userId,
                    FromDate = fromDate.Date,
                    ToDate = toDate.Date
                },
                commandType: CommandType.StoredProcedure,
                commandTimeout: _dbContext.ReportCommandTimeout);
        }
    }
}