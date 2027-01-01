using EchoLogyxErp.Accounting.Data.Entities;
using EchoLogyxErp.Accounting.Data.Repository;

namespace EchoLogyxErp.Accounting.Service.Services
{
    public interface IMaterialReceiveService
    {
        Task<string> GetNextMRRNoAsync(long companyId, CancellationToken cancellationToken = default);

        Task<IEnumerable<MaterialReceiveListItem>> SearchMaterialReceivesAsync(
            long companyId,
            string searchMrrNo,
            string searchReceiveNo,
            DateTime? searchReceiveDate,
            string searchPoNo,
            int? supplierId,
            int pageNumber,
            int pageSize,
            CancellationToken cancellationToken = default);

        Task<MaterialReceive> GetMaterialReceiveAsync(long materialReceiveId, long companyId, CancellationToken cancellationToken = default);

        Task<IEnumerable<MaterialReceiveDetailListItem>> GetMaterialReceiveDetailsAsync(long materialReceiveId, long companyId, CancellationToken cancellationToken = default);

        Task<IEnumerable<AccountListItem>> GetInventoryAccountsAsync(long companyId, CancellationToken cancellationToken = default);

        Task<IEnumerable<ItemListItem>> GetItemsAsync(CancellationToken cancellationToken = default);

        Task<IEnumerable<MaterialReceiveTempDetailListItem>> GetTempLinesAsync(long companyId, long userId, CancellationToken cancellationToken = default);

        Task<decimal> GetTempLineTotalAsync(long companyId, long userId, CancellationToken cancellationToken = default);

        Task ClearTempLinesAsync(long companyId, long userId, CancellationToken cancellationToken = default);

        Task BeginEditMaterialReceiveAsync(long materialReceiveId, long companyId, long userId, CancellationToken cancellationToken = default);

        Task SaveTempLineAsync(MaterialReceiveTempDetail line, CancellationToken cancellationToken = default);

        Task<bool> DeleteTempLineAsync(long materialReceiveTempDetailId, long companyId, long userId, CancellationToken cancellationToken = default);

        Task<long> SaveMaterialReceiveAsync(MaterialReceive materialReceive, long userId, CancellationToken cancellationToken = default);

        Task DeleteMaterialReceiveAsync(long materialReceiveId, long companyId, CancellationToken cancellationToken = default);
    }

    public class MaterialReceiveService : IMaterialReceiveService
    {
        public const string InventoryMapCode = "0005";

        private readonly IMaterialReceiveRepository _materialReceiveRepository;
        private readonly IChartOfAccountRepository _chartOfAccountRepository;

        public MaterialReceiveService(
            IMaterialReceiveRepository materialReceiveRepository,
            IChartOfAccountRepository chartOfAccountRepository)
        {
            _materialReceiveRepository = materialReceiveRepository;
            _chartOfAccountRepository = chartOfAccountRepository;
        }

        public async Task<string> GetNextMRRNoAsync(long companyId, CancellationToken cancellationToken = default)
        {
            ValidateCompanyId(companyId);
            return await _materialReceiveRepository.GetNextMRRNoAsync(companyId, cancellationToken);
        }

        public async Task<IEnumerable<MaterialReceiveListItem>> SearchMaterialReceivesAsync(
            long companyId,
            string searchMrrNo,
            string searchReceiveNo,
            DateTime? searchReceiveDate,
            string searchPoNo,
            int? supplierId,
            int pageNumber,
            int pageSize,
            CancellationToken cancellationToken = default)
        {
            ValidateCompanyId(companyId);
            return await _materialReceiveRepository.GetMaterialReceivesAsync(
                companyId,
                searchMrrNo,
                searchReceiveNo,
                searchReceiveDate,
                searchPoNo,
                supplierId,
                pageNumber,
                pageSize,
                cancellationToken);
        }

        public async Task<MaterialReceive> GetMaterialReceiveAsync(long materialReceiveId, long companyId, CancellationToken cancellationToken = default)
        {
            if (materialReceiveId <= 0)
            {
                throw new ArgumentOutOfRangeException(nameof(materialReceiveId));
            }

            ValidateCompanyId(companyId);
            return await _materialReceiveRepository.GetMaterialReceiveByIdAsync(materialReceiveId, companyId, cancellationToken);
        }

        public async Task<IEnumerable<MaterialReceiveDetailListItem>> GetMaterialReceiveDetailsAsync(long materialReceiveId, long companyId, CancellationToken cancellationToken = default)
        {
            // The lines procedure does not filter by company, so the header is checked first.
            if (await GetMaterialReceiveAsync(materialReceiveId, companyId, cancellationToken) == null)
            {
                return Enumerable.Empty<MaterialReceiveDetailListItem>();
            }

            return await _materialReceiveRepository.GetMaterialReceiveDetailsAsync(materialReceiveId, cancellationToken);
        }

        public async Task<IEnumerable<AccountListItem>> GetInventoryAccountsAsync(long companyId, CancellationToken cancellationToken = default)
        {
            ValidateCompanyId(companyId);
            var accounts = await _chartOfAccountRepository.GetAccountsAsync(companyId, cancellationToken);
            return accounts
                .Where(a => string.Equals(a.MapCode, InventoryMapCode, StringComparison.OrdinalIgnoreCase))
                .OrderBy(a => a.AccountCode);
        }

        public async Task<IEnumerable<ItemListItem>> GetItemsAsync(CancellationToken cancellationToken = default)
        {
            return await _materialReceiveRepository.GetItemsAsync(cancellationToken);
        }

        public async Task<IEnumerable<MaterialReceiveTempDetailListItem>> GetTempLinesAsync(long companyId, long userId, CancellationToken cancellationToken = default)
        {
            ValidateCompanyId(companyId);
            ValidateUserId(userId);
            return await _materialReceiveRepository.GetMaterialReceiveTempDetailsAsync(companyId, userId, cancellationToken);
        }

        public async Task<decimal> GetTempLineTotalAsync(long companyId, long userId, CancellationToken cancellationToken = default)
        {
            var lines = await GetTempLinesAsync(companyId, userId, cancellationToken);
            return lines.Sum(x => x.Amount);
        }

        public async Task ClearTempLinesAsync(long companyId, long userId, CancellationToken cancellationToken = default)
        {
            ValidateCompanyId(companyId);
            ValidateUserId(userId);
            await _materialReceiveRepository.ClearMaterialReceiveTempDetailsAsync(companyId, userId, cancellationToken);
        }

        public async Task BeginEditMaterialReceiveAsync(long materialReceiveId, long companyId, long userId, CancellationToken cancellationToken = default)
        {
            if (materialReceiveId <= 0)
            {
                throw new ArgumentOutOfRangeException(nameof(materialReceiveId));
            }

            ValidateCompanyId(companyId);
            ValidateUserId(userId);

            var header = await _materialReceiveRepository.GetMaterialReceiveByIdAsync(materialReceiveId, companyId, cancellationToken);
            if (header == null)
            {
                throw new ArgumentException("Material receive not found.");
            }

            await _materialReceiveRepository.LoadMaterialReceiveTempFromMaterialReceiveAsync(materialReceiveId, companyId, userId, cancellationToken);
        }

        public async Task SaveTempLineAsync(MaterialReceiveTempDetail line, CancellationToken cancellationToken = default)
        {
            if (line == null)
            {
                throw new ArgumentNullException(nameof(line));
            }

            ValidateCompanyId(line.CompanyId);
            ValidateUserId(line.UserId);

            if (line.ItemId <= 0)
            {
                throw new ArgumentException("Select an item.");
            }

            if (line.Quantity <= 0)
            {
                throw new ArgumentException("Quantity must be greater than zero.");
            }

            if (line.Rate < 0)
            {
                throw new ArgumentException("Rate cannot be negative.");
            }

            var result = await _materialReceiveRepository.SaveMaterialReceiveTempDetailAsync(line, cancellationToken);
            if (!result.Success)
            {
                throw new ArgumentException(result.Message ?? "Line could not be saved.");
            }
        }

        public async Task<bool> DeleteTempLineAsync(long materialReceiveTempDetailId, long companyId, long userId, CancellationToken cancellationToken = default)
        {
            if (materialReceiveTempDetailId <= 0)
            {
                throw new ArgumentOutOfRangeException(nameof(materialReceiveTempDetailId));
            }

            ValidateCompanyId(companyId);
            ValidateUserId(userId);
            return await _materialReceiveRepository.DeleteMaterialReceiveTempDetailAsync(materialReceiveTempDetailId, companyId, userId, cancellationToken);
        }

        public async Task<long> SaveMaterialReceiveAsync(MaterialReceive materialReceive, long userId, CancellationToken cancellationToken = default)
        {
            if (materialReceive == null)
            {
                throw new ArgumentNullException(nameof(materialReceive));
            }

            ValidateCompanyId(materialReceive.CompanyId);
            ValidateUserId(userId);

            if (materialReceive.SupplierId <= 0)
            {
                throw new ArgumentException("Supplier is required.");
            }

            if (materialReceive.AccountId <= 0)
            {
                throw new ArgumentException("Inventory account is required.");
            }

            if (string.IsNullOrWhiteSpace(materialReceive.ReceiveNo))
            {
                throw new ArgumentException("Receive number is required.");
            }

            if (string.IsNullOrWhiteSpace(materialReceive.PoNo))
            {
                throw new ArgumentException("PO number is required.");
            }

            var inventoryAccounts = (await GetInventoryAccountsAsync(materialReceive.CompanyId, cancellationToken)).ToList();
            if (!inventoryAccounts.Any(a => a.AccountId == materialReceive.AccountId))
            {
                throw new ArgumentException("Account must be under map code 0005.");
            }

            var result = await _materialReceiveRepository.SaveMaterialReceiveAsync(materialReceive, userId, cancellationToken);
            if (!result.Success)
            {
                throw new ArgumentException(result.Message ?? "Material receive could not be saved.");
            }

            return result.SavedMaterialReceiveId;
        }

        public async Task DeleteMaterialReceiveAsync(long materialReceiveId, long companyId, CancellationToken cancellationToken = default)
        {
            if (materialReceiveId <= 0)
            {
                throw new ArgumentOutOfRangeException(nameof(materialReceiveId));
            }

            ValidateCompanyId(companyId);
            var result = await _materialReceiveRepository.DeleteMaterialReceiveAsync(materialReceiveId, companyId, cancellationToken);
            if (!result.Success)
            {
                // The procedure passes on the raw database error when a supplier bill uses the receive.
                if (result.Message?.Contains("FK_SupplierBillDetail_MaterialReceive", StringComparison.OrdinalIgnoreCase) == true)
                {
                    throw new ArgumentException("This material receive is on a supplier bill, so it cannot be deleted.");
                }

                throw new ArgumentException(result.Message ?? "Material receive could not be deleted.");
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