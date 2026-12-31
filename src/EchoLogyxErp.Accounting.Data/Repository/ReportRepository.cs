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

        public async Task<IEnumerable<VoucherReportRow>> GetVoucherReportAsync(long companyId, long voucherId, CancellationToken cancellationToken = default)
        {
            var connection = await _dbContext.GetOpenConnectionAsync(cancellationToken);
            return await connection.QueryAsync<VoucherReportRow>(
                ReportStoredProcedures.GetVoucherReport,
                new { CompanyId = companyId, VoucherId = voucherId },
                commandType: CommandType.StoredProcedure,
                commandTimeout: _dbContext.ReportCommandTimeout);
        }

        public async Task<IEnumerable<LedgerReportRow>> GetGeneralLedgerReportAsync(long companyId, long userId, long accountId, DateTime fromDate, DateTime toDate, CancellationToken cancellationToken = default)
        {
            var connection = await _dbContext.GetOpenConnectionAsync(cancellationToken);
            return await connection.QueryAsync<LedgerReportRow>(
                ReportStoredProcedures.GetGeneralLedgerReport,
                new
                {
                    CompanyId = companyId,
                    UserId = userId,
                    AccountId = accountId,
                    FromDate = fromDate.Date,
                    ToDate = toDate.Date
                },
                commandType: CommandType.StoredProcedure,
                commandTimeout: _dbContext.ReportCommandTimeout);
        }

        public async Task<IEnumerable<SupplierLedgerReportRow>> GetSupplierLedgerReportAsync(long companyId, long userId, long accountId, DateTime fromDate, DateTime toDate, CancellationToken cancellationToken = default)
        {
            var connection = await _dbContext.GetOpenConnectionAsync(cancellationToken);
            return await connection.QueryAsync<SupplierLedgerReportRow>(
                ReportStoredProcedures.GetSupplierLedgerReport,
                new
                {
                    CompanyId = companyId,
                    UserId = userId,
                    AccountId = accountId,
                    FromDate = fromDate.Date,
                    ToDate = toDate.Date
                },
                commandType: CommandType.StoredProcedure,
                commandTimeout: _dbContext.ReportCommandTimeout);
        }

        public async Task<IEnumerable<PaymentRegisterReportRow>> GetPaymentRegisterReportAsync(
            long companyId,
            long userId,
            DateTime? fromDate,
            DateTime? toDate,
            string voucherStatus,
            CancellationToken cancellationToken = default)
        {
            var connection = await _dbContext.GetOpenConnectionAsync(cancellationToken);
            return await connection.QueryAsync<PaymentRegisterReportRow>(
                ReportStoredProcedures.GetPaymentRegisterReport,
                new
                {
                    CompanyId = companyId,
                    UserId = userId,
                    FromDate = fromDate?.Date,
                    ToDate = toDate?.Date,
                    VoucherStatus = voucherStatus
                },
                commandType: CommandType.StoredProcedure,
                commandTimeout: _dbContext.ReportCommandTimeout);
        }

        public async Task<IEnumerable<ApAgingReportRow>> GetApAgingReportAsync(
            long companyId,
            long userId,
            DateTime asOfDate,
            int? supplierId,
            CancellationToken cancellationToken = default)
        {
            var connection = await _dbContext.GetOpenConnectionAsync(cancellationToken);
            var parameters = new DynamicParameters();
            parameters.Add("@CompanyId", companyId);
            parameters.Add("@UserId", userId);
            parameters.Add("@AsOfDate", asOfDate.Date, DbType.Date);
            parameters.Add("@SupplierId", supplierId, DbType.Int32);

            return await connection.QueryAsync<ApAgingReportRow>(
                ReportStoredProcedures.GetApAgingReport,
                parameters,
                commandType: CommandType.StoredProcedure,
                commandTimeout: _dbContext.ReportCommandTimeout);
        }
    }
}