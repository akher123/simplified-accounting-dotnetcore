using System;
using System.Collections.Generic;
using System.Threading;
using System.Threading.Tasks;
using EchoLogyxErp.Accounting.Data.Repository;
using EchoLogyxErp.Accounting.Shared.Models;

namespace EchoLogyxErp.Accounting.Service.Services
{
    public interface IReportService
    {
        Task<IReadOnlyList<VoucherReportRow>> GetVoucherReportAsync(long companyId, long voucherId, CancellationToken cancellationToken = default);

        Task<IReadOnlyList<LedgerReportRow>> GetGeneralLedgerReportAsync(long companyId, long userId, long accountId, DateTime fromDate, DateTime toDate, CancellationToken cancellationToken = default);

        Task<IReadOnlyList<SupplierLedgerReportRow>> GetSupplierLedgerReportAsync(long companyId, long userId, long accountId, DateTime fromDate, DateTime toDate, CancellationToken cancellationToken = default);

        Task<IReadOnlyList<PaymentRegisterReportRow>> GetPaymentRegisterReportAsync(
            long companyId,
            long userId,
            DateTime? fromDate,
            DateTime? toDate,
            string voucherStatus = "Approved",
            CancellationToken cancellationToken = default);

        Task<IReadOnlyList<ApAgingReportRow>> GetApAgingReportAsync(
            long companyId,
            long userId,
            DateTime asOfDate,
            int? supplierId = null,
            CancellationToken cancellationToken = default);
    }

    public sealed class ReportService : IReportService
    {
        private readonly IReportRepository _repository;

        public ReportService(IReportRepository repository)
        {
            _repository = repository;
        }

        public async Task<IReadOnlyList<VoucherReportRow>> GetVoucherReportAsync(long companyId, long voucherId, CancellationToken cancellationToken = default)
        {
            if (companyId <= 0)
            {
                throw new ArgumentOutOfRangeException(nameof(companyId));
            }

            if (voucherId <= 0)
            {
                throw new ArgumentOutOfRangeException(nameof(voucherId));
            }

            var rows = await _repository.GetVoucherReportAsync(companyId, voucherId, cancellationToken);
            return new List<VoucherReportRow>(rows);
        }

        public async Task<IReadOnlyList<LedgerReportRow>> GetGeneralLedgerReportAsync(long companyId, long userId, long accountId, DateTime fromDate, DateTime toDate, CancellationToken cancellationToken = default)
        {
            if (companyId <= 0)
            {
                throw new ArgumentOutOfRangeException(nameof(companyId));
            }

            if (userId <= 0)
            {
                throw new ArgumentOutOfRangeException(nameof(userId));
            }

            if (accountId <= 0)
            {
                throw new ArgumentOutOfRangeException(nameof(accountId));
            }

            if (fromDate.Date > toDate.Date)
            {
                throw new ArgumentException("From date cannot be after to date.");
            }

            var rows = await _repository.GetGeneralLedgerReportAsync(companyId, userId, accountId, fromDate, toDate, cancellationToken);
            return new List<LedgerReportRow>(rows);
        }

        public async Task<IReadOnlyList<SupplierLedgerReportRow>> GetSupplierLedgerReportAsync(long companyId, long userId, long accountId, DateTime fromDate, DateTime toDate, CancellationToken cancellationToken = default)
        {
            if (companyId <= 0)
            {
                throw new ArgumentOutOfRangeException(nameof(companyId));
            }

            if (userId <= 0)
            {
                throw new ArgumentOutOfRangeException(nameof(userId));
            }

            if (accountId <= 0)
            {
                throw new ArgumentOutOfRangeException(nameof(accountId));
            }

            if (fromDate.Date > toDate.Date)
            {
                throw new ArgumentException("From date cannot be after to date.");
            }

            var rows = await _repository.GetSupplierLedgerReportAsync(companyId, userId, accountId, fromDate, toDate, cancellationToken);
            return new List<SupplierLedgerReportRow>(rows);
        }

        public async Task<IReadOnlyList<PaymentRegisterReportRow>> GetPaymentRegisterReportAsync(
            long companyId,
            long userId,
            DateTime? fromDate,
            DateTime? toDate,
            string voucherStatus = "Approved",
            CancellationToken cancellationToken = default)
        {
            if (companyId <= 0)
            {
                throw new ArgumentOutOfRangeException(nameof(companyId));
            }

            if (userId <= 0)
            {
                throw new ArgumentOutOfRangeException(nameof(userId));
            }

            if (fromDate.HasValue && toDate.HasValue && fromDate.Value.Date > toDate.Value.Date)
            {
                throw new ArgumentException("From date cannot be after to date.");
            }

            var rows = await _repository.GetPaymentRegisterReportAsync(
                companyId,
                userId,
                fromDate,
                toDate,
                voucherStatus,
                cancellationToken);
            return new List<PaymentRegisterReportRow>(rows);
        }

        public async Task<IReadOnlyList<ApAgingReportRow>> GetApAgingReportAsync(
            long companyId,
            long userId,
            DateTime asOfDate,
            int? supplierId = null,
            CancellationToken cancellationToken = default)
        {
            if (companyId <= 0)
            {
                throw new ArgumentOutOfRangeException(nameof(companyId));
            }

            if (userId <= 0)
            {
                throw new ArgumentOutOfRangeException(nameof(userId));
            }

            var rows = await _repository.GetApAgingReportAsync(companyId, userId, asOfDate, supplierId, cancellationToken);
            return new List<ApAgingReportRow>(rows);
        }
    }
}