namespace EchoLogyxErp.Accounting.Service.Services
{
    public interface ISupplierService
    {
        Task<IEnumerable<Supplier>> GetSuppliersAsync(bool includeInactive = false, CancellationToken cancellationToken = default);

        Task<IEnumerable<Supplier>> GetSuppliersForCompanyAsync(long companyId, bool includeInactive = false, CancellationToken cancellationToken = default);

        Task<Supplier> GetSupplierByIdAsync(int supplierId, long companyId, CancellationToken cancellationToken = default);

        Task<int> CreateSupplierAsync(Supplier supplier, long companyId, CancellationToken cancellationToken = default);

        Task<bool> UpdateSupplierAsync(Supplier supplier, long companyId, CancellationToken cancellationToken = default);

        Task<bool> DeleteSupplierAsync(int supplierId, long companyId, CancellationToken cancellationToken = default);
    }

    public class SupplierService : ISupplierService
    {
        private readonly ISupplierRepository _supplierRepository;
        private readonly IChartOfAccountRepository _chartOfAccountRepository;

        public SupplierService(
            ISupplierRepository supplierRepository,
            IChartOfAccountRepository chartOfAccountRepository)
        {
            _supplierRepository = supplierRepository;
            _chartOfAccountRepository = chartOfAccountRepository;
        }

        public async Task<IEnumerable<Supplier>> GetSuppliersAsync(bool includeInactive = false, CancellationToken cancellationToken = default)
        {
            return await _supplierRepository.GetSuppliersAsync(includeInactive, cancellationToken);
        }

        public async Task<IEnumerable<Supplier>> GetSuppliersForCompanyAsync(long companyId, bool includeInactive = false, CancellationToken cancellationToken = default)
        {
            if (companyId <= 0)
            {
                throw new ArgumentOutOfRangeException(nameof(companyId));
            }

            return await _supplierRepository.GetSuppliersForCompanyAsync(companyId, includeInactive, cancellationToken);
        }

        public async Task<Supplier> GetSupplierByIdAsync(int supplierId, long companyId, CancellationToken cancellationToken = default)
        {
            if (supplierId <= 0)
            {
                throw new ArgumentOutOfRangeException(nameof(supplierId));
            }

            if (companyId <= 0)
            {
                throw new ArgumentOutOfRangeException(nameof(companyId));
            }

            var supplier = await _supplierRepository.GetSupplierByIdAsync(supplierId, cancellationToken);
            if (supplier?.PayableAccountId is not long accountId)
            {
                return supplier;
            }

            // Suppliers carry no company; their payable account does.
            var account = await _chartOfAccountRepository.GetAccountByIdAsync(accountId, cancellationToken);
            return account?.CompanyId == companyId ? supplier : null;
        }

        public async Task<int> CreateSupplierAsync(Supplier supplier, long companyId, CancellationToken cancellationToken = default)
        {
            ValidateSupplierForSave(supplier, requireSupplierId: false);

            if (companyId <= 0)
            {
                throw new ArgumentOutOfRangeException(nameof(companyId));
            }

            return await _supplierRepository.CreateSupplierAsync(supplier, companyId, cancellationToken);
        }

        public async Task<bool> UpdateSupplierAsync(Supplier supplier, long companyId, CancellationToken cancellationToken = default)
        {
            ValidateSupplierForSave(supplier, requireSupplierId: true);
            if (await GetSupplierByIdAsync(supplier.SupplierID, companyId, cancellationToken) == null)
            {
                return false;
            }

            return await _supplierRepository.UpdateSupplierAsync(supplier, cancellationToken);
        }

        public async Task<bool> DeleteSupplierAsync(int supplierId, long companyId, CancellationToken cancellationToken = default)
        {
            if (await GetSupplierByIdAsync(supplierId, companyId, cancellationToken) == null)
            {
                return false;
            }

            return await _supplierRepository.DeleteSupplierAsync(supplierId, cancellationToken);
        }

        private static void ValidateSupplierForSave(Supplier supplier, bool requireSupplierId)
        {
            if (supplier == null)
            {
                throw new ArgumentNullException(nameof(supplier));
            }

            if (requireSupplierId && supplier.SupplierID <= 0)
            {
                throw new ArgumentException("SupplierID is required for update.", nameof(supplier));
            }

            if (string.IsNullOrWhiteSpace(supplier.SupplierName))
            {
                throw new ArgumentException("SupplierName is required.", nameof(supplier));
            }
        }
    }
}