using System.Collections.Generic;
using System.Threading;
using System.Threading.Tasks;
using EchoLogyxErp.Accounting.Data.Entities;
using EchoLogyxErp.Accounting.Data.Repository;

namespace EchoLogyxErp.Accounting.Service.Services;

public interface IPaymentModeService
{
    Task<IEnumerable<PaymentMode>> GetPaymentModesAsync(long companyId, CancellationToken cancellationToken = default);

    Task<PaymentMode> GetPaymentModeByIdAsync(long paymentModeId, CancellationToken cancellationToken = default);

    Task<long> CreatePaymentModeAsync(PaymentMode paymentMode, CancellationToken cancellationToken = default);

    Task<bool> UpdatePaymentModeAsync(PaymentMode paymentMode, CancellationToken cancellationToken = default);

    Task<bool> DeletePaymentModeAsync(long paymentModeId, CancellationToken cancellationToken = default);
}

public class PaymentModeService : IPaymentModeService
{
    private readonly IPaymentModeRepository _paymentModeRepository;

    public PaymentModeService(IPaymentModeRepository paymentModeRepository)
    {
        _paymentModeRepository = paymentModeRepository;
    }

    public async Task<IEnumerable<PaymentMode>> GetPaymentModesAsync(long companyId, CancellationToken cancellationToken = default)
    {
        if (companyId <= 0)
        {
            throw new ArgumentOutOfRangeException(nameof(companyId));
        }

        return await _paymentModeRepository.GetPaymentModesAsync(companyId, cancellationToken);
    }

    public async Task<PaymentMode> GetPaymentModeByIdAsync(long paymentModeId, CancellationToken cancellationToken = default)
    {
        if (paymentModeId <= 0)
        {
            throw new ArgumentOutOfRangeException(nameof(paymentModeId));
        }

        return await _paymentModeRepository.GetPaymentModeByIdAsync(paymentModeId, cancellationToken);
    }

    public async Task<long> CreatePaymentModeAsync(PaymentMode paymentMode, CancellationToken cancellationToken = default)
    {
        ValidatePaymentModeForSave(paymentMode, requirePaymentModeId: false);
        return await _paymentModeRepository.CreatePaymentModeAsync(paymentMode, cancellationToken);
    }

    public async Task<bool> UpdatePaymentModeAsync(PaymentMode paymentMode, CancellationToken cancellationToken = default)
    {
        ValidatePaymentModeForSave(paymentMode, requirePaymentModeId: true);
        return await _paymentModeRepository.UpdatePaymentModeAsync(paymentMode, cancellationToken);
    }

    public async Task<bool> DeletePaymentModeAsync(long paymentModeId, CancellationToken cancellationToken = default)
    {
        if (paymentModeId <= 0)
        {
            throw new ArgumentOutOfRangeException(nameof(paymentModeId));
        }

        return await _paymentModeRepository.DeletePaymentModeAsync(paymentModeId, cancellationToken);
    }

    private static void ValidatePaymentModeForSave(PaymentMode paymentMode, bool requirePaymentModeId)
    {
        if (paymentMode == null)
        {
            throw new ArgumentNullException(nameof(paymentMode));
        }

        if (requirePaymentModeId && paymentMode.PaymentModeId <= 0)
        {
            throw new ArgumentException("PaymentModeId is required for update.", nameof(paymentMode));
        }

        if (paymentMode.CompanyId <= 0)
        {
            throw new ArgumentException("CompanyId is required.", nameof(paymentMode));
        }

        if (string.IsNullOrWhiteSpace(paymentMode.ModeCode))
        {
            throw new ArgumentException("ModeCode is required.", nameof(paymentMode));
        }

        if (string.IsNullOrWhiteSpace(paymentMode.ModeName))
        {
            throw new ArgumentException("ModeName is required.", nameof(paymentMode));
        }
    }
}