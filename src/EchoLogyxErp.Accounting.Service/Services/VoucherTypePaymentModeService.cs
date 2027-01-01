namespace EchoLogyxErp.Accounting.Service.Services
{
    public interface IVoucherTypePaymentModeService
    {
        Task<IEnumerable<VoucherTypePaymentModeListItem>> GetVoucherTypePaymentModesAsync(long companyId, long? voucherTypeId, CancellationToken cancellationToken = default);

        Task<IEnumerable<long>> GetMappedPaymentModeIdsAsync(long companyId, long voucherTypeId, CancellationToken cancellationToken = default);

        Task<bool> SetMappedPaymentModesAsync(long companyId, long voucherTypeId, IEnumerable<long> paymentModeIds, CancellationToken cancellationToken = default);

        Task<bool> DeleteVoucherTypePaymentModeAsync(long voucherTypePaymentModeId, long companyId, CancellationToken cancellationToken = default);
    }

    public class VoucherTypePaymentModeService : IVoucherTypePaymentModeService
    {
        private readonly IVoucherTypePaymentModeRepository _mappingRepository;
        private readonly IPaymentModeRepository _paymentModeRepository;

        public VoucherTypePaymentModeService(
            IVoucherTypePaymentModeRepository mappingRepository,
            IPaymentModeRepository paymentModeRepository)
        {
            _mappingRepository = mappingRepository;
            _paymentModeRepository = paymentModeRepository;
        }

        public async Task<IEnumerable<VoucherTypePaymentModeListItem>> GetVoucherTypePaymentModesAsync(long companyId, long? voucherTypeId, CancellationToken cancellationToken = default)
        {
            if (companyId <= 0)
            {
                throw new ArgumentOutOfRangeException(nameof(companyId));
            }

            if (voucherTypeId.HasValue && voucherTypeId.Value <= 0)
            {
                throw new ArgumentOutOfRangeException(nameof(voucherTypeId));
            }

            return await _mappingRepository.GetVoucherTypePaymentModesAsync(companyId, voucherTypeId, cancellationToken);
        }

        public async Task<IEnumerable<long>> GetMappedPaymentModeIdsAsync(long companyId, long voucherTypeId, CancellationToken cancellationToken = default)
        {
            ValidateCompanyAndVoucherType(companyId, voucherTypeId);
            return await _mappingRepository.GetMappedPaymentModeIdsAsync(companyId, voucherTypeId, cancellationToken);
        }

        public async Task<bool> SetMappedPaymentModesAsync(long companyId, long voucherTypeId, IEnumerable<long> paymentModeIds, CancellationToken cancellationToken = default)
        {
            ValidateCompanyAndVoucherType(companyId, voucherTypeId);

            if (paymentModeIds != null)
            {
                foreach (var paymentModeId in paymentModeIds)
                {
                    if (paymentModeId <= 0)
                    {
                        continue;
                    }

                    var mode = await _paymentModeRepository.GetPaymentModeByIdAsync(paymentModeId, cancellationToken);
                    if (mode == null || mode.CompanyId != companyId)
                    {
                        throw new ArgumentException("One or more payment modes are invalid for the selected company.");
                    }
                }
            }

            return await _mappingRepository.SetMappedPaymentModesAsync(companyId, voucherTypeId, paymentModeIds, cancellationToken);
        }

        public async Task<bool> DeleteVoucherTypePaymentModeAsync(long voucherTypePaymentModeId, long companyId, CancellationToken cancellationToken = default)
        {
            if (voucherTypePaymentModeId <= 0)
            {
                throw new ArgumentOutOfRangeException(nameof(voucherTypePaymentModeId));
            }

            // The delete procedure does not filter by company, so the mapping must be in this company's list.
            var mappings = await GetVoucherTypePaymentModesAsync(companyId, null, cancellationToken);
            if (!mappings.Any(m => m.VoucherTypePaymentModeId == voucherTypePaymentModeId))
            {
                return false;
            }

            return await _mappingRepository.DeleteVoucherTypePaymentModeAsync(voucherTypePaymentModeId, cancellationToken);
        }

        private static void ValidateCompanyAndVoucherType(long companyId, long voucherTypeId)
        {
            if (companyId <= 0)
            {
                throw new ArgumentOutOfRangeException(nameof(companyId));
            }

            if (voucherTypeId <= 0)
            {
                throw new ArgumentOutOfRangeException(nameof(voucherTypeId));
            }
        }
    }
}