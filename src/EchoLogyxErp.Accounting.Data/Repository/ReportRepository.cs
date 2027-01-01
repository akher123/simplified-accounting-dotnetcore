using Dapper;
using EchoLogyxErp.Accounting.Data.Context;
using EchoLogyxErp.Accounting.Shared.Models;
using System.Data;

namespace EchoLogyxErp.Accounting.Data.Repository
{
    public interface IReportRepository
    {
        Task<IEnumerable<VoucherReportRow>> GetVoucherReportAsync(long companyId, long voucherId, CancellationToken cancellationToken = default);

        Task<IEnumerable<LedgerReportRow>> GetGeneralLedgerReportAsync(long companyId, long userId, long accountId, DateTime fromDate, DateTime toDate, CancellationToken cancellationToken = default);

        Task<IEnumerable<SupplierLedgerReportRow>> GetSupplierLedgerReportAsync(long companyId, long userId, long accountId, DateTime fromDate, DateTime toDate, CancellationToken cancellationToken = default);

        Task<IEnumerable<PaymentRegisterReportRow>> GetPaymentRegisterReportAsync(
            long companyId,
            long userId,
            DateTime? fromDate,
            DateTime? toDate,
            string voucherStatus,
            CancellationToken cancellationToken = default);

        Task<IEnumerable<ApAgingReportRow>> GetApAgingReportAsync(
            long companyId,
            long userId,
            DateTime asOfDate,
            int? supplierId,
            CancellationToken cancellationToken = default);
    }

    public sealed class ReportRepository : IReportRepository
    {
        private readonly IApplicationDbContext _dbContext;

        public ReportRepository(IApplicationDbContext dbContext)
        {
            _dbContext = dbContext;
        }

        public Task<IEnumerable<VoucherReportRow>> GetVoucherReportAsync(long companyId, long voucherId, CancellationToken cancellationToken = default)
        {
            return QueryReportAsync<VoucherReportRow>(
                ReportStoredProcedures.GetVoucherReport,
                new { CompanyId = companyId, VoucherId = voucherId },
                cancellationToken);
        }

        public Task<IEnumerable<LedgerReportRow>> GetGeneralLedgerReportAsync(long companyId, long userId, long accountId, DateTime fromDate, DateTime toDate, CancellationToken cancellationToken = default)
        {
            return QueryReportAsync<LedgerReportRow>(
                ReportStoredProcedures.GetGeneralLedgerReport,
                new
                {
                    CompanyId = companyId,
                    UserId = userId,
                    AccountId = accountId,
                    FromDate = fromDate.Date,
                    ToDate = toDate.Date
                },
                cancellationToken);
        }

        public Task<IEnumerable<SupplierLedgerReportRow>> GetSupplierLedgerReportAsync(long companyId, long userId, long accountId, DateTime fromDate, DateTime toDate, CancellationToken cancellationToken = default)
        {
            return QueryReportAsync<SupplierLedgerReportRow>(
                ReportStoredProcedures.GetSupplierLedgerReport,
                new
                {
                    CompanyId = companyId,
                    UserId = userId,
                    AccountId = accountId,
                    FromDate = fromDate.Date,
                    ToDate = toDate.Date
                },
                cancellationToken);
        }

        public Task<IEnumerable<PaymentRegisterReportRow>> GetPaymentRegisterReportAsync(
            long companyId,
            long userId,
            DateTime? fromDate,
            DateTime? toDate,
            string voucherStatus,
            CancellationToken cancellationToken = default)
        {
            return QueryReportAsync<PaymentRegisterReportRow>(
                ReportStoredProcedures.GetPaymentRegisterReport,
                new
                {
                    CompanyId = companyId,
                    UserId = userId,
                    FromDate = fromDate?.Date,
                    ToDate = toDate?.Date,
                    VoucherStatus = voucherStatus
                },
                cancellationToken);
        }

        public Task<IEnumerable<ApAgingReportRow>> GetApAgingReportAsync(
            long companyId,
            long userId,
            DateTime asOfDate,
            int? supplierId,
            CancellationToken cancellationToken = default)
        {
            var parameters = new DynamicParameters();
            parameters.Add("@CompanyId", companyId);
            parameters.Add("@UserId", userId);
            parameters.Add("@AsOfDate", asOfDate.Date, DbType.Date);
            parameters.Add("@SupplierId", supplierId, DbType.Int32);

            return QueryReportAsync<ApAgingReportRow>(
                ReportStoredProcedures.GetApAgingReport,
                parameters,
                cancellationToken);
        }

        // The token goes to the command as well, so a report nobody is waiting for stops running.
        private async Task<IEnumerable<T>> QueryReportAsync<T>(string procedure, object parameters, CancellationToken cancellationToken)
        {
            var connection = await _dbContext.GetOpenConnectionAsync(cancellationToken);
            return await connection.QueryAsync<T>(new CommandDefinition(
                procedure,
                parameters,
                commandTimeout: _dbContext.ReportCommandTimeout,
                commandType: CommandType.StoredProcedure,
                cancellationToken: cancellationToken));
        }
    }
}