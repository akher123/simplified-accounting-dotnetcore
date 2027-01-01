using EchoLogyxErp.Accounting.Shared.Constent;

namespace EchoLogyxErp.Accounting.Service.Services
{
    public interface ISupplierBillService
    {
        Task<string> GetNextSupplierBillNoAsync(long companyId, CancellationToken cancellationToken = default);

        Task<IEnumerable<SupplierBillListItem>> SearchSupplierBillsAsync(
            long companyId,
            string searchBillNo,
            int? supplierId,
            string status,
            DateTime? searchBillDate,
            int pageNumber,
            int pageSize,
            CancellationToken cancellationToken = default);

        Task<SupplierBill> GetSupplierBillAsync(long supplierBillId, long companyId, CancellationToken cancellationToken = default);

        Task<IEnumerable<SupplierBillDetailListItem>> GetSupplierBillDetailsAsync(long supplierBillId, long companyId, CancellationToken cancellationToken = default);

        Task<IEnumerable<BillableMaterialReceiveListItem>> GetBillableMaterialReceivesAsync(
            long companyId,
            int supplierId,
            long? supplierBillId,
            DateTime? receiveDateFrom = null,
            DateTime? receiveDateTo = null,
            CancellationToken cancellationToken = default);

        Task<long> SaveDraftAsync(
            long? supplierBillId,
            long companyId,
            long userId,
            int supplierId,
            DateTime billDate,
            string remarks,
            IEnumerable<long> materialReceiveIds,
            CancellationToken cancellationToken = default);

        Task SubmitAsync(long supplierBillId, long companyId, long userId, CancellationToken cancellationToken = default);

        Task<string> AcceptAsync(long supplierBillId, long companyId, long userId, CancellationToken cancellationToken = default);

        Task RejectAsync(long supplierBillId, long companyId, long userId, string? reason, CancellationToken cancellationToken = default);

        Task ReturnForCorrectionAsync(long supplierBillId, long companyId, long userId, string? reason, CancellationToken cancellationToken = default);

        Task<IEnumerable<SupplierBillJournalPreviewLine>> GetJournalPreviewAsync(long supplierBillId, long companyId, CancellationToken cancellationToken = default);
    }

    public class SupplierBillService : ISupplierBillService
    {
        private readonly ISupplierBillRepository _supplierBillRepository;

        public SupplierBillService(ISupplierBillRepository supplierBillRepository)
        {
            _supplierBillRepository = supplierBillRepository;
        }

        public async Task<string> GetNextSupplierBillNoAsync(long companyId, CancellationToken cancellationToken = default)
        {
            ValidateCompanyId(companyId);
            return await _supplierBillRepository.GetNextSupplierBillNoAsync(companyId, cancellationToken);
        }

        public async Task<IEnumerable<SupplierBillListItem>> SearchSupplierBillsAsync(
            long companyId,
            string searchBillNo,
            int? supplierId,
            string status,
            DateTime? searchBillDate,
            int pageNumber,
            int pageSize,
            CancellationToken cancellationToken = default)
        {
            ValidateCompanyId(companyId);
            return await _supplierBillRepository.GetSupplierBillsAsync(
                companyId,
                searchBillNo,
                supplierId,
                status,
                searchBillDate,
                pageNumber,
                pageSize,
                cancellationToken);
        }

        public async Task<SupplierBill> GetSupplierBillAsync(long supplierBillId, long companyId, CancellationToken cancellationToken = default)
        {
            if (supplierBillId <= 0)
            {
                throw new ArgumentOutOfRangeException(nameof(supplierBillId));
            }

            ValidateCompanyId(companyId);
            return await _supplierBillRepository.GetSupplierBillByIdAsync(supplierBillId, companyId, cancellationToken);
        }

        public async Task<IEnumerable<SupplierBillDetailListItem>> GetSupplierBillDetailsAsync(long supplierBillId, long companyId, CancellationToken cancellationToken = default)
        {
            // The lines procedure does not filter by company, so the header is checked first.
            if (await GetSupplierBillAsync(supplierBillId, companyId, cancellationToken) == null)
            {
                return Enumerable.Empty<SupplierBillDetailListItem>();
            }

            return await _supplierBillRepository.GetSupplierBillDetailsAsync(supplierBillId, cancellationToken);
        }

        public async Task<IEnumerable<BillableMaterialReceiveListItem>> GetBillableMaterialReceivesAsync(
            long companyId,
            int supplierId,
            long? supplierBillId,
            DateTime? receiveDateFrom = null,
            DateTime? receiveDateTo = null,
            CancellationToken cancellationToken = default)
        {
            ValidateCompanyId(companyId);
            if (supplierId <= 0)
            {
                return Enumerable.Empty<BillableMaterialReceiveListItem>();
            }

            return await _supplierBillRepository.GetBillableMaterialReceivesAsync(
                companyId,
                supplierId,
                supplierBillId,
                receiveDateFrom,
                receiveDateTo,
                cancellationToken);
        }

        public async Task<long> SaveDraftAsync(
            long? supplierBillId,
            long companyId,
            long userId,
            int supplierId,
            DateTime billDate,
            string remarks,
            IEnumerable<long> materialReceiveIds,
            CancellationToken cancellationToken = default)
        {
            ValidateCompanyId(companyId);
            if (userId <= 0)
            {
                throw new ArgumentOutOfRangeException(nameof(userId));
            }

            if (supplierId <= 0)
            {
                throw new ArgumentException("Supplier is required.");
            }

            var ids = materialReceiveIds?.Where(id => id > 0).Distinct().ToList() ?? new List<long>();
            if (ids.Count == 0)
            {
                throw new ArgumentException("Select at least one MRR.");
            }

            if (supplierBillId > 0)
            {
                var existing = await _supplierBillRepository.GetSupplierBillByIdAsync(supplierBillId.Value, companyId, cancellationToken);
                if (existing == null)
                {
                    throw new ArgumentException("Supplier bill not found.");
                }

                if (!IsEditableStatus(existing.Status))
                {
                    throw new ArgumentException("Only draft or returned bills can be edited.");
                }
            }

            var result = await _supplierBillRepository.SaveSupplierBillAsync(
                supplierBillId,
                companyId,
                userId,
                supplierId,
                billDate,
                remarks,
                ids,
                cancellationToken);

            if (!result.Success)
            {
                throw new ArgumentException(result.Message ?? "Could not save supplier bill.");
            }

            return result.SavedSupplierBillId;
        }

        public async Task SubmitAsync(long supplierBillId, long companyId, long userId, CancellationToken cancellationToken = default)
        {
            var result = await _supplierBillRepository.SubmitSupplierBillAsync(supplierBillId, companyId, userId, cancellationToken);
            if (!result.Success)
            {
                throw new ArgumentException(result.Message ?? "Could not submit supplier bill.");
            }
        }

        public async Task<string> AcceptAsync(long supplierBillId, long companyId, long userId, CancellationToken cancellationToken = default)
        {
            return await VerifyAsync(supplierBillId, companyId, userId, "Accept", null, cancellationToken);
        }

        public async Task RejectAsync(long supplierBillId, long companyId, long userId, string? reason, CancellationToken cancellationToken = default)
        {
            if (string.IsNullOrWhiteSpace(reason))
            {
                throw new ArgumentException("Rejection reason is required.");
            }

            await VerifyAsync(supplierBillId, companyId, userId, "Reject", reason.Trim(), cancellationToken);
        }

        public async Task ReturnForCorrectionAsync(long supplierBillId, long companyId, long userId, string? reason, CancellationToken cancellationToken = default)
        {
            await VerifyAsync(supplierBillId, companyId, userId, "Return", string.IsNullOrWhiteSpace(reason) ? null : reason.Trim(), cancellationToken);
        }

        public async Task<IEnumerable<SupplierBillJournalPreviewLine>> GetJournalPreviewAsync(long supplierBillId, long companyId, CancellationToken cancellationToken = default)
        {
            if (supplierBillId <= 0)
            {
                throw new ArgumentOutOfRangeException(nameof(supplierBillId));
            }

            ValidateCompanyId(companyId);
            return await _supplierBillRepository.GetSupplierBillJournalPreviewAsync(supplierBillId, companyId, cancellationToken);
        }

        private async Task<string> VerifyAsync(long supplierBillId, long companyId, long userId, string action, string? reason, CancellationToken cancellationToken)
        {
            if (supplierBillId <= 0)
            {
                throw new ArgumentOutOfRangeException(nameof(supplierBillId));
            }

            ValidateCompanyId(companyId);
            if (userId <= 0)
            {
                throw new ArgumentOutOfRangeException(nameof(userId));
            }

            var result = await _supplierBillRepository.VerifySupplierBillAsync(
                supplierBillId,
                companyId,
                userId,
                action,
                reason,
                cancellationToken);

            if (!result.Success)
            {
                throw new ArgumentException(result.Message ?? "Verification action failed.");
            }

            return result.Message;
        }

        private static bool IsEditableStatus(string status)
        {
            return string.Equals(status, SupplierBillStatusCodes.Draft, StringComparison.OrdinalIgnoreCase)
                || string.Equals(status, SupplierBillStatusCodes.Returned, StringComparison.OrdinalIgnoreCase);
        }

        private static void ValidateCompanyId(long companyId)
        {
            if (companyId <= 0)
            {
                throw new ArgumentOutOfRangeException(nameof(companyId));
            }
        }
    }
}