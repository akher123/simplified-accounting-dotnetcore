using System.Net;
using EchoLogyxErp.Accounting.Shared.ExceptionHelper;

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

        // Without canPayBills, nothing that adds, changes or removes a bill payment is allowed.
        Task BeginEditVoucherAsync(long voucherId, long companyId, long userId, bool canPayBills, CancellationToken cancellationToken = default);

        Task<long> SaveTempLineAsync(VoucherTempLine line, bool canPayBills, CancellationToken cancellationToken = default);

        Task<bool> DeleteTempLineAsync(long voucherTempLineId, long companyId, long userId, CancellationToken cancellationToken = default);

        Task<long> SaveVoucherAsync(Voucher voucher, long userId, bool canPayBills, CancellationToken cancellationToken = default);

        Task<bool> DeleteVoucherAsync(long voucherId, long companyId, bool canPayBills, CancellationToken cancellationToken = default);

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
        private readonly IVoucherTypeRepository _voucherTypeRepository;

        public VoucherPostingService(
            IVoucherRepository voucherRepository,
            IChartOfAccountRepository chartOfAccountRepository,
            ICurrencyRepository currencyRepository,
            IVoucherTypeRepository voucherTypeRepository)
        {
            _voucherRepository = voucherRepository;
            _chartOfAccountRepository = chartOfAccountRepository;
            _currencyRepository = currencyRepository;
            _voucherTypeRepository = voucherTypeRepository;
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

        public async Task BeginEditVoucherAsync(long voucherId, long companyId, long userId, bool canPayBills, CancellationToken cancellationToken = default)
        {
            var voucher = await GetVoucherAsync(voucherId, cancellationToken);
            if (voucher == null || voucher.CompanyId != companyId)
            {
                throw new ArgumentException("Voucher not found for this company.");
            }

            if (voucher.IsFromSupplierBill)
            {
                throw new ArgumentException("This voucher comes from a supplier bill and cannot be edited.");
            }

            if (!canPayBills)
            {
                await EnsureHasNoPaymentAsync(voucher, cancellationToken);
            }

            await _voucherRepository.LoadVoucherTempFromVoucherAsync(voucherId, companyId, userId, voucher.VoucherTypeId, cancellationToken);
        }

        public async Task<long> SaveTempLineAsync(VoucherTempLine line, bool canPayBills, CancellationToken cancellationToken = default)
        {
            await ValidateTempLineAsync(line, cancellationToken);
            ValidateAmounts(line.DebitAmount, line.CreditAmount);

            // Read here, as the rules depend on it and the caller could claim any code.
            var typeCode = await GetTypeCodeAsync(line.VoucherTypeId, cancellationToken);
            await ValidateBillRulesAsync(line, typeCode, cancellationToken);

            // A draft line belongs to no voucher yet, so any reference on another type pays a bill.
            if (!canPayBills && !IsBillVoucherType(typeCode) && PaysBill(line.BillReferenceNo, ownPostNo: string.Empty))
            {
                throw PaymentRefused();
            }

            return await _voucherRepository.SaveVoucherTempLineAsync(line, cancellationToken);
        }

        public async Task<bool> DeleteTempLineAsync(long voucherTempLineId, long companyId, long userId, CancellationToken cancellationToken = default)
        {
            return await _voucherRepository.DeleteVoucherTempLineAsync(voucherTempLineId, companyId, userId, cancellationToken);
        }

        public async Task<long> SaveVoucherAsync(Voucher voucher, long userId, bool canPayBills, CancellationToken cancellationToken = default)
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

            var draftLines = (await GetTempLinesAsync(voucher.CompanyId, userId, cancellationToken)).ToList();
            if (!ComputeTempBalance(draftLines).IsBalanced)
            {
                throw new ArgumentException("Debit and credit must be equal before saving the voucher.");
            }

            if (!canPayBills)
            {
                await EnsureSaveTouchesNoPaymentAsync(voucher, draftLines, cancellationToken);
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

        public async Task<bool> DeleteVoucherAsync(long voucherId, long companyId, bool canPayBills, CancellationToken cancellationToken = default)
        {
            if (!canPayBills)
            {
                var voucher = await GetVoucherAsync(voucherId, cancellationToken);
                // Another company's voucher is left to the delete itself, which does not find it.
                if (voucher?.CompanyId == companyId)
                {
                    await EnsureHasNoPaymentAsync(voucher, cancellationToken);
                }
            }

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

        /// <summary>
        /// Outside a bill voucher, a line pays a bill when it carries the reference of another voucher.
        /// A line typed while the voucher was a bill voucher keeps its own number, which pays nothing.
        /// </summary>
        private static bool PaysBill(string billReferenceNo, string ownPostNo) =>
            !string.IsNullOrWhiteSpace(billReferenceNo)
            && !string.Equals(billReferenceNo.Trim(), ownPostNo?.Trim(), StringComparison.OrdinalIgnoreCase);

        private static EchoLogyxException PaymentRefused() =>
            new("Only an account manager or administrator can add, change or delete a bill payment.",
                (int)HttpStatusCode.Forbidden);

        private async Task<string> GetTypeCodeAsync(long voucherTypeId, CancellationToken cancellationToken)
        {
            var type = await _voucherTypeRepository.GetVoucherTypeByIdAsync(voucherTypeId, cancellationToken);
            return type?.TypeCode ?? throw new ArgumentException("Voucher type not found.");
        }

        private async Task EnsureHasNoPaymentAsync(Voucher saved, CancellationToken cancellationToken)
        {
            if (IsBillVoucherType(await GetTypeCodeAsync(saved.VoucherTypeId, cancellationToken)))
            {
                return;
            }

            var lines = await _voucherRepository.GetVoucherLinesAsync(saved.VoucherId, cancellationToken);
            if (lines.Any(line => PaysBill(line.BillReferenceNo, saved.PostNo)))
            {
                throw PaymentRefused();
            }
        }

        private async Task EnsureSaveTouchesNoPaymentAsync(Voucher voucher, IReadOnlyList<VoucherTempLineListItem> draftLines, CancellationToken cancellationToken)
        {
            var saved = voucher.VoucherId > 0 ? await GetVoucherAsync(voucher.VoucherId, cancellationToken) : null;
            if (saved != null && saved.CompanyId != voucher.CompanyId)
            {
                saved = null;
            }

            // Saving replaces the stored lines, so they must hold no payment either.
            if (saved != null)
            {
                await EnsureHasNoPaymentAsync(saved, cancellationToken);
            }

            if (IsBillVoucherType(await GetTypeCodeAsync(voucher.VoucherTypeId, cancellationToken)))
            {
                return;
            }

            // A saved voucher keeps its post number, whatever the request says. A new voucher cannot
            // claim the number of another one, which the database keeps unique.
            var ownPostNo = saved?.PostNo ?? voucher.PostNo;
            if (draftLines.Any(line => PaysBill(line.BillReferenceNo, ownPostNo)))
            {
                throw PaymentRefused();
            }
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