using System;
using System.Collections.Generic;
using System.Data;
using System.Threading;
using System.Threading.Tasks;
using Dapper;
using EchoLogyxErp.Accounting.Data.Context;
using EchoLogyxErp.Accounting.Data.Entities;
using EchoLogyxErp.Accounting.Shared.Models;

namespace EchoLogyxErp.Accounting.Data.Repository
{
    public interface IVoucherRepository
    {
        Task<string> GetNextPostNoAsync(long companyId, CancellationToken cancellationToken = default);

        Task<bool> VoucherNoExistsAsync(long companyId, long voucherTypeId, string voucherNo, long? excludeVoucherId, CancellationToken cancellationToken = default);

        Task<IEnumerable<VoucherListItem>> GetVouchersAsync(long companyId, string searchPostNo, string searchVoucherNo, DateTime? searchDate, string voucherStatus, int pageNumber, int pageSize, CancellationToken cancellationToken = default);

        Task<Voucher> GetVoucherByIdAsync(long voucherId, CancellationToken cancellationToken = default);

        Task<IEnumerable<VoucherLineListItem>> GetVoucherLinesAsync(long voucherId, CancellationToken cancellationToken = default);

        Task<IEnumerable<VoucherTempLineListItem>> GetVoucherTempLinesAsync(long companyId, long userId, CancellationToken cancellationToken = default);

        Task ClearVoucherTempLinesAsync(long companyId, long userId, CancellationToken cancellationToken = default);

        Task LoadVoucherTempFromVoucherAsync(long voucherId, long companyId, long userId, long voucherTypeId, CancellationToken cancellationToken = default);

        Task<long> SaveVoucherTempLineAsync(VoucherTempLine line, CancellationToken cancellationToken = default);

        Task<bool> DeleteVoucherTempLineAsync(long voucherTempLineId, long companyId, long userId, CancellationToken cancellationToken = default);

        Task<VoucherSaveResult> SaveVoucherAsync(Voucher voucher, long userId, CancellationToken cancellationToken = default);

        Task<VoucherDeleteResult> DeleteVoucherAsync(long voucherId, long companyId, CancellationToken cancellationToken = default);

        Task<VoucherApprovalResult> SetVoucherApprovalAsync(long voucherId, long companyId, long userId, bool approve, string rejectionReason, CancellationToken cancellationToken = default);

        Task<IEnumerable<PendingBillListItem>> GetPendingBillVouchersAsync(long companyId, long accountId, DateTime? fromDate, DateTime? toDate, CancellationToken cancellationToken = default);
    }

    public sealed class VoucherSaveResult
    {
        public bool Success { get; set; }

        public string Message { get; set; }

        public long VoucherId { get; set; }
    }

    public sealed class VoucherDeleteResult
    {
        public bool Success { get; set; }

        public string Message { get; set; }
    }

    public sealed class VoucherApprovalResult
    {
        public bool Success { get; set; }

        public string Message { get; set; }
    }

    public class VoucherRepository : IVoucherRepository
    {
        private readonly IApplicationDbContext _dbContext;

        public VoucherRepository(IApplicationDbContext dbContext)
        {
            _dbContext = dbContext;
        }

        public async Task<string> GetNextPostNoAsync(long companyId, CancellationToken cancellationToken = default)
        {
            var connection = await _dbContext.GetOpenConnectionAsync(cancellationToken);
            return await connection.QuerySingleAsync<string>(
                VoucherStoredProcedures.GetNextVoucherPostNo,
                new { CompanyId = companyId },
                commandType: CommandType.StoredProcedure);
        }

        public async Task<bool> VoucherNoExistsAsync(long companyId, long voucherTypeId, string voucherNo, long? excludeVoucherId, CancellationToken cancellationToken = default)
        {
            var connection = await _dbContext.GetOpenConnectionAsync(cancellationToken);
            return await connection.QuerySingleAsync<bool>(
                VoucherStoredProcedures.VoucherNoExists,
                new { CompanyId = companyId, VoucherTypeId = voucherTypeId, VoucherNo = voucherNo, ExcludeVoucherId = excludeVoucherId },
                commandType: CommandType.StoredProcedure);
        }

        public async Task<IEnumerable<VoucherListItem>> GetVouchersAsync(long companyId, string searchPostNo, string searchVoucherNo, DateTime? searchDate, string voucherStatus, int pageNumber, int pageSize, CancellationToken cancellationToken = default)
        {
            var connection = await _dbContext.GetOpenConnectionAsync(cancellationToken);
            return await connection.QueryAsync<VoucherListItem>(
                VoucherStoredProcedures.GetVouchers,
                new { CompanyId = companyId, SearchPostNo = searchPostNo, SearchVoucherNo = searchVoucherNo, SearchDate = searchDate, VoucherStatus = voucherStatus, PageNumber = pageNumber, PageSize = pageSize },
                commandType: CommandType.StoredProcedure);
        }

        public async Task<Voucher> GetVoucherByIdAsync(long voucherId, CancellationToken cancellationToken = default)
        {
            var connection = await _dbContext.GetOpenConnectionAsync(cancellationToken);
            return await connection.QueryFirstOrDefaultAsync<Voucher>(
                VoucherStoredProcedures.GetVoucherById,
                new { VoucherId = voucherId },
                commandType: CommandType.StoredProcedure);
        }

        public async Task<IEnumerable<VoucherLineListItem>> GetVoucherLinesAsync(long voucherId, CancellationToken cancellationToken = default)
        {
            var connection = await _dbContext.GetOpenConnectionAsync(cancellationToken);
            return await connection.QueryAsync<VoucherLineListItem>(
                VoucherStoredProcedures.GetVoucherLines,
                new { VoucherId = voucherId },
                commandType: CommandType.StoredProcedure);
        }

        public async Task<IEnumerable<VoucherTempLineListItem>> GetVoucherTempLinesAsync(long companyId, long userId, CancellationToken cancellationToken = default)
        {
            var connection = await _dbContext.GetOpenConnectionAsync(cancellationToken);
            return await connection.QueryAsync<VoucherTempLineListItem>(
                VoucherStoredProcedures.GetVoucherTempLines,
                new { CompanyId = companyId, UserId = userId },
                commandType: CommandType.StoredProcedure);
        }

        public async Task ClearVoucherTempLinesAsync(long companyId, long userId, CancellationToken cancellationToken = default)
        {
            var connection = await _dbContext.GetOpenConnectionAsync(cancellationToken);
            await connection.ExecuteAsync(
                VoucherStoredProcedures.ClearVoucherTempLines,
                new { CompanyId = companyId, UserId = userId },
                commandType: CommandType.StoredProcedure);
        }

        public async Task LoadVoucherTempFromVoucherAsync(long voucherId, long companyId, long userId, long voucherTypeId, CancellationToken cancellationToken = default)
        {
            var connection = await _dbContext.GetOpenConnectionAsync(cancellationToken);
            await connection.ExecuteAsync(
                VoucherStoredProcedures.LoadVoucherTempFromVoucher,
                new { VoucherId = voucherId, CompanyId = companyId, UserId = userId, VoucherTypeId = voucherTypeId },
                commandType: CommandType.StoredProcedure);
        }

        public async Task<long> SaveVoucherTempLineAsync(VoucherTempLine line, CancellationToken cancellationToken = default)
        {
            var connection = await _dbContext.GetOpenConnectionAsync(cancellationToken);
            var parameters = new DynamicParameters();
            parameters.Add("@VoucherTempLineId", line.VoucherTempLineId > 0 ? (long?)line.VoucherTempLineId : null);
            parameters.Add("@CompanyId", line.CompanyId);
            parameters.Add("@UserId", line.UserId);
            parameters.Add("@VoucherTypeId", line.VoucherTypeId);
            parameters.Add("@AccountId", line.AccountId);
            parameters.Add("@CostCenterId", line.CostCenterId);
            parameters.Add("@CurrencyId", line.CurrencyId);
            parameters.Add("@DebitAmount", line.DebitAmount);
            parameters.Add("@CreditAmount", line.CreditAmount);
            parameters.Add("@Description", line.Description);
            parameters.Add("@ExchangeRate", line.ExchangeRate);
            parameters.Add("@BillNo", line.BillNo);
            parameters.Add("@BillReferenceNo", line.BillReferenceNo);
            parameters.Add("@BillDetailNo", line.BillDetailNo);
            parameters.Add("@BillKey", line.BillKey);
            parameters.Add("@NewTempLineId", dbType: DbType.Int64, direction: ParameterDirection.Output);

            await connection.ExecuteAsync(
                VoucherStoredProcedures.SaveVoucherTempLine,
                parameters,
                commandType: CommandType.StoredProcedure);

            return parameters.Get<long>("@NewTempLineId");
        }

        public async Task<bool> DeleteVoucherTempLineAsync(long voucherTempLineId, long companyId, long userId, CancellationToken cancellationToken = default)
        {
            var connection = await _dbContext.GetOpenConnectionAsync(cancellationToken);
            var parameters = new DynamicParameters();
            parameters.Add("@VoucherTempLineId", voucherTempLineId);
            parameters.Add("@CompanyId", companyId);
            parameters.Add("@UserId", userId);
            parameters.Add("@Success", dbType: DbType.Boolean, direction: ParameterDirection.Output);

            await connection.ExecuteAsync(
                VoucherStoredProcedures.DeleteVoucherTempLine,
                parameters,
                commandType: CommandType.StoredProcedure);

            return parameters.Get<bool>("@Success");
        }

        public async Task<VoucherSaveResult> SaveVoucherAsync(Voucher voucher, long userId, CancellationToken cancellationToken = default)
        {
            var connection = await _dbContext.GetOpenConnectionAsync(cancellationToken);
            var parameters = new DynamicParameters();
            parameters.Add("@VoucherId", voucher.VoucherId > 0 ? (long?)voucher.VoucherId : null);
            parameters.Add("@CompanyId", voucher.CompanyId);
            parameters.Add("@UserId", userId);
            parameters.Add("@VoucherTypeId", voucher.VoucherTypeId);
            parameters.Add("@PaymentModeId", voucher.PaymentModeId);
            parameters.Add("@PostNo", voucher.PostNo);
            parameters.Add("@PostDate", voucher.PostDate.Date);
            parameters.Add("@VoucherNo", voucher.VoucherNo);
            parameters.Add("@Description", voucher.Description);
            parameters.Add("@ReferenceNo", voucher.ReferenceNo);
            parameters.Add("@DinNo", voucher.DinNo);
            parameters.Add("@ChequeNo", voucher.ChequeNo);
            parameters.Add("@ChequeDate", voucher.ChequeDate);
            parameters.Add("@PayType", voucher.PayType);
            parameters.Add("@AccountName", voucher.AccountName);
            parameters.Add("@VoucherStatus", voucher.VoucherStatus ?? "Submitted");
            parameters.Add("@Success", dbType: DbType.Boolean, direction: ParameterDirection.Output);
            parameters.Add("@Message", dbType: DbType.String, size: 500, direction: ParameterDirection.Output);
            parameters.Add("@SavedVoucherId", dbType: DbType.Int64, direction: ParameterDirection.Output);

            await connection.ExecuteAsync(
                VoucherStoredProcedures.SaveVoucher,
                parameters,
                commandType: CommandType.StoredProcedure);

            return new VoucherSaveResult
            {
                Success = parameters.Get<bool>("@Success"),
                Message = parameters.Get<string>("@Message"),
                VoucherId = parameters.Get<long>("@SavedVoucherId")
            };
        }

        public async Task<VoucherDeleteResult> DeleteVoucherAsync(long voucherId, long companyId, CancellationToken cancellationToken = default)
        {
            var connection = await _dbContext.GetOpenConnectionAsync(cancellationToken);
            var parameters = new DynamicParameters();
            parameters.Add("@VoucherId", voucherId);
            parameters.Add("@CompanyId", companyId);
            parameters.Add("@Success", dbType: DbType.Boolean, direction: ParameterDirection.Output);
            parameters.Add("@Message", dbType: DbType.String, size: 500, direction: ParameterDirection.Output);

            await connection.ExecuteAsync(
                VoucherStoredProcedures.DeleteVoucher,
                parameters,
                commandType: CommandType.StoredProcedure);

            return new VoucherDeleteResult
            {
                Success = parameters.Get<bool>("@Success"),
                Message = parameters.Get<string>("@Message")
            };
        }

        public async Task<VoucherApprovalResult> SetVoucherApprovalAsync(long voucherId, long companyId, long userId, bool approve, string rejectionReason, CancellationToken cancellationToken = default)
        {
            var connection = await _dbContext.GetOpenConnectionAsync(cancellationToken);
            var parameters = new DynamicParameters();
            parameters.Add("@VoucherId", voucherId);
            parameters.Add("@CompanyId", companyId);
            parameters.Add("@UserId", userId);
            parameters.Add("@Approve", approve);
            parameters.Add("@RejectionReason", rejectionReason);
            parameters.Add("@Success", dbType: DbType.Boolean, direction: ParameterDirection.Output);
            parameters.Add("@Message", dbType: DbType.String, size: 500, direction: ParameterDirection.Output);

            await connection.ExecuteAsync(
                VoucherStoredProcedures.SetVoucherApproval,
                parameters,
                commandType: CommandType.StoredProcedure);

            return new VoucherApprovalResult
            {
                Success = parameters.Get<bool>("@Success"),
                Message = parameters.Get<string>("@Message")
            };
        }

        public async Task<IEnumerable<PendingBillListItem>> GetPendingBillVouchersAsync(long companyId, long accountId, DateTime? fromDate, DateTime? toDate, CancellationToken cancellationToken = default)
        {
            var connection = await _dbContext.GetOpenConnectionAsync(cancellationToken);
            return await connection.QueryAsync<PendingBillListItem>(
                VoucherStoredProcedures.GetPendingBillVouchers,
                new { CompanyId = companyId, AccountId = accountId, FromDate = fromDate, ToDate = toDate },
                commandType: CommandType.StoredProcedure);
        }
    }
}