using System;
using System.Collections.Generic;
using System.Threading;
using System.Threading.Tasks;
using EchoLogyxErp.Accounting.Data.Entities;
using EchoLogyxErp.Accounting.Data.Repository;

namespace EchoLogyxErp.Accounting.Service.Services
{
    public interface ISupplierService
    {
        Task<IEnumerable<Supplier>> GetSuppliersAsync(bool includeInactive = false, CancellationToken cancellationToken = default);

        Task<IEnumerable<Supplier>> GetSuppliersForCompanyAsync(long companyId, bool includeInactive = false, CancellationToken cancellationToken = default);

        Task<Supplier> GetSupplierByIdAsync(int supplierId, CancellationToken cancellationToken = default);

        Task<int> CreateSupplierAsync(Supplier supplier, long companyId, CancellationToken cancellationToken = default);

        Task<bool> UpdateSupplierAsync(Supplier supplier, CancellationToken cancellationToken = default);

        Task<bool> DeleteSupplierAsync(int supplierId, CancellationToken cancellationToken = default);
    }

    public class SupplierService : ISupplierService
    {
        private readonly ISupplierRepository _supplierRepository;

        public SupplierService(ISupplierRepository supplierRepository)
        {
            _supplierRepository = supplierRepository;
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

        public async Task<Supplier> GetSupplierByIdAsync(int supplierId, CancellationToken cancellationToken = default)
        {
            if (supplierId <= 0)
            {
                throw new ArgumentOutOfRangeException(nameof(supplierId));
            }

            return await _supplierRepository.GetSupplierByIdAsync(supplierId, cancellationToken);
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

        public async Task<bool> UpdateSupplierAsync(Supplier supplier, CancellationToken cancellationToken = default)
        {
            ValidateSupplierForSave(supplier, requireSupplierId: true);
            return await _supplierRepository.UpdateSupplierAsync(supplier, cancellationToken);
        }

        public async Task<bool> DeleteSupplierAsync(int supplierId, CancellationToken cancellationToken = default)
        {
            if (supplierId <= 0)
            {
                throw new ArgumentOutOfRangeException(nameof(supplierId));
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