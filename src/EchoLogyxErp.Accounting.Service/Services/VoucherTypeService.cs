using System;
using System.Collections.Generic;
using System.Threading;
using System.Threading.Tasks;
using EchoLogyxErp.Accounting.Data.Entities;
using EchoLogyxErp.Accounting.Data.Repository;

namespace EchoLogyxErp.Accounting.Service.Services
{
    public interface IVoucherTypeService
    {
        Task<IEnumerable<VoucherType>> GetVoucherTypesAsync(CancellationToken cancellationToken = default);

        Task<VoucherType> GetVoucherTypeByIdAsync(long voucherTypeId, CancellationToken cancellationToken = default);

        Task<long> CreateVoucherTypeAsync(VoucherType voucherType, CancellationToken cancellationToken = default);

        Task<bool> UpdateVoucherTypeAsync(VoucherType voucherType, CancellationToken cancellationToken = default);

        Task<bool> DeleteVoucherTypeAsync(long voucherTypeId, CancellationToken cancellationToken = default);
    }

    public class VoucherTypeService : IVoucherTypeService
    {
        private readonly IVoucherTypeRepository _voucherTypeRepository;

        public VoucherTypeService(IVoucherTypeRepository voucherTypeRepository)
        {
            _voucherTypeRepository = voucherTypeRepository;
        }

        public async Task<IEnumerable<VoucherType>> GetVoucherTypesAsync(CancellationToken cancellationToken = default)
        {
            return await _voucherTypeRepository.GetVoucherTypesAsync(cancellationToken);
        }

        public async Task<VoucherType> GetVoucherTypeByIdAsync(long voucherTypeId, CancellationToken cancellationToken = default)
        {
            if (voucherTypeId <= 0)
            {
                throw new ArgumentOutOfRangeException(nameof(voucherTypeId));
            }

            return await _voucherTypeRepository.GetVoucherTypeByIdAsync(voucherTypeId, cancellationToken);
        }

        public async Task<long> CreateVoucherTypeAsync(VoucherType voucherType, CancellationToken cancellationToken = default)
        {
            ValidateVoucherTypeForSave(voucherType, requireVoucherTypeId: false);
            return await _voucherTypeRepository.CreateVoucherTypeAsync(voucherType, cancellationToken);
        }

        public async Task<bool> UpdateVoucherTypeAsync(VoucherType voucherType, CancellationToken cancellationToken = default)
        {
            ValidateVoucherTypeForSave(voucherType, requireVoucherTypeId: true);
            return await _voucherTypeRepository.UpdateVoucherTypeAsync(voucherType, cancellationToken);
        }

        public async Task<bool> DeleteVoucherTypeAsync(long voucherTypeId, CancellationToken cancellationToken = default)
        {
            if (voucherTypeId <= 0)
            {
                throw new ArgumentOutOfRangeException(nameof(voucherTypeId));
            }

            return await _voucherTypeRepository.DeleteVoucherTypeAsync(voucherTypeId, cancellationToken);
        }

        private static void ValidateVoucherTypeForSave(VoucherType voucherType, bool requireVoucherTypeId)
        {
            if (voucherType == null)
            {
                throw new ArgumentNullException(nameof(voucherType));
            }

            if (requireVoucherTypeId && voucherType.VoucherTypeId <= 0)
            {
                throw new ArgumentException("VoucherTypeId is required for update.", nameof(voucherType));
            }

            if (string.IsNullOrWhiteSpace(voucherType.TypeCode))
            {
                throw new ArgumentException("TypeCode is required.", nameof(voucherType));
            }

            if (string.IsNullOrWhiteSpace(voucherType.TypeName))
            {
                throw new ArgumentException("TypeName is required.", nameof(voucherType));
            }
        }
    }
}