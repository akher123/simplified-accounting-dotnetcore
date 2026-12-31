using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading;
using System.Threading.Tasks;
using EchoLogyxErp.Accounting.Data.Entities;
using EchoLogyxErp.Accounting.Data.Repository;
using EchoLogyxErp.Accounting.Shared.Models;

namespace EchoLogyxErp.Accounting.Service.Services
{
    public interface IVoucherPostingService
    {
        Task<string> GetNextPostNoAsync(long companyId, CancellationToken cancellationToken = default);

        Task<IEnumerable<VoucherListItem>> SearchVouchersAsync(long companyId, string searchPostNo, string searchVoucherNo, DateTime? searchDate, string voucherStatus, int pageNumber, int pageSize, CancellationToken cancellationToken = default);

        Task ApproveVoucherAsync(long voucherId, long companyId, long userId, CancellationToken cancellationToken = default);

        Task RejectVoucherAsync(long voucherId, long companyId, long userId, string rejectionReason, CancellationToken cancellationToken = default);

        Task<Voucher> GetVoucherAsync(long voucherId, CancellationToken cancellationToken = default);

        Task<IEnumerable<VoucherLineListItem>> GetVoucherLinesAsync(long voucherId, CancellationToken cancellationToken = default);

        Task<IEnumerable<VoucherTempLineListItem>> GetTempLinesAsync(long companyId, long userId, CancellationToken cancellationToken = default);

        Task<VoucherTempBalance> GetTempBalanceAsync(long companyId, long userId, CancellationToken cancellationToken = default);

        VoucherTempBalance ComputeTempBalance(IReadOnlyList<VoucherTempLineListItem> lines);

        Task ClearTempLinesAsync(long companyId, long userId, CancellationToken cancellationToken = default);

        Task BeginEditVoucherAsync(long voucherId, long companyId, long userId, CancellationToken cancellationToken = default);

        Task<long> SaveTempLineAsync(VoucherTempLine line, string voucherTypeCode, CancellationToken cancellationToken = default);

        Task<bool> DeleteTempLineAsync(long voucherTempLineId, long companyId, long userId, CancellationToken cancellationToken = default);

        Task<long> SaveVoucherAsync(Voucher voucher, long userId, CancellationToken cancellationToken = default);

        Task<bool> DeleteVoucherAsync(long voucherId, long companyId, CancellationToken cancellationToken = default);

        Task<IEnumerable<PendingBillListItem>> GetPendingBillsAsync(long companyId, long accountId, DateTime? fromDate, DateTime? toDate, CancellationToken cancellationToken = default);

        bool IsChequeVoucherType(string typeCode);

        bool IsBillVoucherType(string typeCode);
    }

    public class VoucherPostingService : IVoucherPostingService
    {
        public const string BillVoucherTypeCode = "BV";
        private static readonly string[] ChequeTypeCodes = { "BP", "BR", "CV" };
        private static readonly string[] PayableAccountPrefixes = { "03", "05" };

        private readonly IVoucherRepository _voucherRepository;
        private readonly IChartOfAccountRepository _chartOfAccountRepository;
        private readonly ICurrencyRepository _currencyRepository;

        public VoucherPostingService(
            IVoucherRepository voucherRepository,
            IChartOfAccountRepository chartOfAccountRepository,
            ICurrencyRepository currencyRepository)
        {
            _voucherRepository = voucherRepository;
            _chartOfAccountRepository = chartOfAccountRepository;
            _currencyRepository = currencyRepository;
        }

        public async Task<string> GetNextPostNoAsync(long companyId, CancellationToken cancellationToken = default)
        {
            ValidateCompanyId(companyId);
            return await _voucherRepository.GetNextPostNoAsync(companyId, cancellationToken);
        }

        public async Task<IEnumerable<VoucherListItem>> SearchVouchersAsync(long companyId, string searchPostNo, string searchVoucherNo, DateTime? searchDate, string voucherStatus, int pageNumber, int pageSize, CancellationToken cancellationToken = default)
        {
            ValidateCompanyId(companyId);
            return await _voucherRepository.GetVouchersAsync(companyId, searchPostNo, searchVoucherNo, searchDate, voucherStatus, pageNumber, pageSize, cancellationToken);
        }

        public async Task ApproveVoucherAsync(long voucherId, long companyId, long userId, CancellationToken cancellationToken = default)
        {
            if (voucherId <= 0)
            {
                throw new ArgumentOutOfRangeException(nameof(voucherId));
            }

            ValidateCompanyId(companyId);
            ValidateUserId(userId);

            var result = await _voucherRepository.SetVoucherApprovalAsync(voucherId, companyId, userId, approve: true, rejectionReason: null, cancellationToken);
            if (!result.Success)
            {
                throw new ArgumentException(result.Message ?? "Voucher could not be approved.");
            }
        }

        public async Task RejectVoucherAsync(long voucherId, long companyId, long userId, string rejectionReason, CancellationToken cancellationToken = default)
        {
            if (voucherId <= 0)
            {
                throw new ArgumentOutOfRangeException(nameof(voucherId));
            }

            ValidateCompanyId(companyId);
            ValidateUserId(userId);

            if (string.IsNullOrWhiteSpace(rejectionReason))
            {
                throw new ArgumentException("Rejection reason is required.");
            }

            var result = await _voucherRepository.SetVoucherApprovalAsync(voucherId, companyId, userId, approve: false, rejectionReason: rejectionReason.Trim(), cancellationToken);
            if (!result.Success)
            {
                throw new ArgumentException(result.Message ?? "Voucher could not be rejected.");
            }
        }

        public async Task<Voucher> GetVoucherAsync(long voucherId, CancellationToken cancellationToken = default)
        {
            if (voucherId <= 0)
            {
                throw new ArgumentOutOfRangeException(nameof(voucherId));
            }

            return await _voucherRepository.GetVoucherByIdAsync(voucherId, cancellationToken);
        }

        public async Task<IEnumerable<VoucherLineListItem>> GetVoucherLinesAsync(long voucherId, CancellationToken cancellationToken = default)
        {
            if (voucherId <= 0)
            {
                throw new ArgumentOutOfRangeException(nameof(voucherId));
            }

            return await _voucherRepository.GetVoucherLinesAsync(voucherId, cancellationToken);
        }

        public async Task<IEnumerable<VoucherTempLineListItem>> GetTempLinesAsync(long companyId, long userId, CancellationToken cancellationToken = default)
        {
            ValidateCompanyId(companyId);
            ValidateUserId(userId);
            return await _voucherRepository.GetVoucherTempLinesAsync(companyId, userId, cancellationToken);
        }

        public async Task<VoucherTempBalance> GetTempBalanceAsync(long companyId, long userId, CancellationToken cancellationToken = default)
        {
            var lines = await GetTempLinesAsync(companyId, userId, cancellationToken);
            return ComputeTempBalance(lines.ToList());
        }

        public VoucherTempBalance ComputeTempBalance(IReadOnlyList<VoucherTempLineListItem> lines)
        {
            if (lines == null)
            {
                throw new ArgumentNullException(nameof(lines));
            }

            var debitTotal = Math.Round(lines.Sum(x => x.DebitAmount), 2);
            var creditTotal = Math.Round(lines.Sum(x => x.CreditAmount), 2);
            var diff = Math.Round(debitTotal - creditTotal, 2);

            var balance = new VoucherTempBalance
            {
                DebitTotal = debitTotal,
                CreditTotal = creditTotal,
                IsBalanced = diff == 0 && debitTotal > 0
            };

            if (diff > 0)
            {
                balance.SuggestedCredit = diff;
            }
            else if (diff < 0)
            {
                balance.SuggestedDebit = 0 - diff;
            }

            return balance;
        }

        public async Task ClearTempLinesAsync(long companyId, long userId, CancellationToken cancellationToken = default)
        {
            ValidateCompanyId(companyId);
            ValidateUserId(userId);
            await _voucherRepository.ClearVoucherTempLinesAsync(companyId, userId, cancellationToken);
        }

        public async Task BeginEditVoucherAsync(long voucherId, long companyId, long userId, CancellationToken cancellationToken = default)
        {
            var voucher = await GetVoucherAsync(voucherId, cancellationToken);
            if (voucher == null || voucher.CompanyId != companyId)
            {
                throw new ArgumentException("Voucher not found for this company.");
            }

            await _voucherRepository.LoadVoucherTempFromVoucherAsync(voucherId, companyId, userId, voucher.VoucherTypeId, cancellationToken);
        }

        public async Task<long> SaveTempLineAsync(VoucherTempLine line, string voucherTypeCode, CancellationToken cancellationToken = default)
        {
            await ValidateTempLineAsync(line, cancellationToken);
            ValidateAmounts(line.DebitAmount, line.CreditAmount);
            await ValidateBillRulesAsync(line, voucherTypeCode, cancellationToken);

            return await _voucherRepository.SaveVoucherTempLineAsync(line, cancellationToken);
        }

        public async Task<bool> DeleteTempLineAsync(long voucherTempLineId, long companyId, long userId, CancellationToken cancellationToken = default)
        {
            return await _voucherRepository.DeleteVoucherTempLineAsync(voucherTempLineId, companyId, userId, cancellationToken);
        }

        public async Task<long> SaveVoucherAsync(Voucher voucher, long userId, CancellationToken cancellationToken = default)
        {
            ValidateUserId(userId);
            ValidateCompanyId(voucher.CompanyId);

            if (string.IsNullOrWhiteSpace(voucher.PostNo))
            {
                throw new ArgumentException("Post number is required.");
            }

            if (string.IsNullOrWhiteSpace(voucher.VoucherNo))
            {
                throw new ArgumentException("Voucher number is required.");
            }

            if (voucher.VoucherTypeId <= 0)
            {
                throw new ArgumentException("Voucher type is required.");
            }

            var balance = await GetTempBalanceAsync(voucher.CompanyId, userId, cancellationToken);
            if (!balance.IsBalanced)
            {
                throw new ArgumentException("Debit and credit must be equal before saving the voucher.");
            }

            if (await _voucherRepository.VoucherNoExistsAsync(voucher.CompanyId, voucher.VoucherTypeId, voucher.VoucherNo, voucher.VoucherId > 0 ? voucher.VoucherId : (long?)null, cancellationToken))
            {
                throw new ArgumentException("Voucher number already exists for this voucher type.");
            }

            var result = await _voucherRepository.SaveVoucherAsync(voucher, userId, cancellationToken);
            if (!result.Success)
            {
                throw new ArgumentException(result.Message ?? "Voucher could not be saved.");
            }

            return result.VoucherId;
        }

        public async Task<bool> DeleteVoucherAsync(long voucherId, long companyId, CancellationToken cancellationToken = default)
        {
            var result = await _voucherRepository.DeleteVoucherAsync(voucherId, companyId, cancellationToken);
            if (!result.Success)
            {
                throw new ArgumentException(result.Message ?? "Voucher could not be deleted.");
            }

            return true;
        }

        public async Task<IEnumerable<PendingBillListItem>> GetPendingBillsAsync(long companyId, long accountId, DateTime? fromDate, DateTime? toDate, CancellationToken cancellationToken = default)
        {
            ValidateCompanyId(companyId);
            if (accountId <= 0)
            {
                throw new ArgumentOutOfRangeException(nameof(accountId));
            }

            return await _voucherRepository.GetPendingBillVouchersAsync(companyId, accountId, fromDate, toDate, cancellationToken);
        }

        public bool IsChequeVoucherType(string typeCode)
        {
            return !string.IsNullOrWhiteSpace(typeCode)
                && ChequeTypeCodes.Contains(typeCode.Trim().ToUpperInvariant());
        }

        public bool IsBillVoucherType(string typeCode)
        {
            return string.Equals(typeCode?.Trim(), BillVoucherTypeCode, StringComparison.OrdinalIgnoreCase);
        }

        private async Task ValidateBillRulesAsync(VoucherTempLine line, string voucherTypeCode, CancellationToken cancellationToken)
        {
            if (!IsBillVoucherType(voucherTypeCode) || line.CreditAmount <= 0)
            {
                return;
            }

            if (!await IsPayableAccountAsync(line.AccountId, cancellationToken))
            {
                return;
            }

            if (string.IsNullOrWhiteSpace(line.BillNo))
            {
                throw new ArgumentException("Bill number is required for this payable account on a bill voucher.");
            }
        }

        private async Task<bool> IsPayableAccountAsync(long accountId, CancellationToken cancellationToken)
        {
            var account = await _chartOfAccountRepository.GetAccountByIdAsync(accountId, cancellationToken);
            if (account == null)
            {
                return false;
            }

            var legacy = account.LegacyCode?.Trim();
            if (!string.IsNullOrEmpty(legacy))
            {
                return PayableAccountPrefixes.Any(p => legacy.StartsWith(p, StringComparison.OrdinalIgnoreCase));
            }

            var code = account.AccountCode?.Trim();
            return !string.IsNullOrEmpty(code)
                && PayableAccountPrefixes.Any(p => code.StartsWith(p, StringComparison.OrdinalIgnoreCase));
        }

        private async Task ValidateTempLineAsync(VoucherTempLine line, CancellationToken cancellationToken)
        {
            if (line.CompanyId <= 0)
            {
                throw new ArgumentException("Company is required.");
            }

            if (line.UserId <= 0)
            {
                throw new ArgumentException("User is required.");
            }

            if (line.VoucherTypeId <= 0)
            {
                throw new ArgumentException("Voucher type is required.");
            }

            if (line.AccountId <= 0)
            {
                throw new ArgumentException("Account is required.");
            }

            if (line.CostCenterId <= 0)
            {
                throw new ArgumentException("Cost center is required.");
            }

            if (!line.CurrencyId.HasValue || line.CurrencyId.Value <= 0)
            {
                throw new ArgumentException("Currency is required. Add BDT in Currencies (Master setup).");
            }

            var currency = await _currencyRepository.GetCurrencyByIdAsync(line.CurrencyId.Value, cancellationToken);
            if (currency == null || currency.CompanyId != line.CompanyId)
            {
                throw new ArgumentException("Invalid currency for this company.");
            }
        }

        private static void ValidateAmounts(decimal debit, decimal credit)
        {
            if (debit < 0 || credit < 0)
            {
                throw new ArgumentException("Amounts cannot be negative.");
            }

            if (debit > 0 && credit > 0)
            {
                throw new ArgumentException("Enter either a debit or a credit amount, not both.");
            }

            if (debit == 0 && credit == 0)
            {
                throw new ArgumentException("Enter a debit or credit amount.");
            }
        }

        private static void ValidateCompanyId(long companyId)
        {
            if (companyId <= 0)
            {
                throw new ArgumentOutOfRangeException(nameof(companyId));
            }
        }

        private static void ValidateUserId(long userId)
        {
            if (userId <= 0)
            {
                throw new ArgumentOutOfRangeException(nameof(userId));
            }
        }
    }
}