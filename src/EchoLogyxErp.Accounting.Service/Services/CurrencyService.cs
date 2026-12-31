using EchoLogyxErp.Accounting.Data.Entities;
using EchoLogyxErp.Accounting.Data.Repository;

namespace EchoLogyxErp.Accounting.Service.Services
{
    public interface ICurrencyService
    {
        Task<IEnumerable<Currency>> GetCurrenciesAsync(long companyId, CancellationToken cancellationToken = default);

        Task<Currency> GetCurrencyByIdAsync(long currencyId, CancellationToken cancellationToken = default);

        Task<long> CreateCurrencyAsync(Currency currency, CancellationToken cancellationToken = default);

        Task<bool> UpdateCurrencyAsync(Currency currency, CancellationToken cancellationToken = default);

        Task<bool> DeleteCurrencyAsync(long currencyId, CancellationToken cancellationToken = default);
    }

    public class CurrencyService : ICurrencyService
    {
        private readonly ICurrencyRepository _currencyRepository;

        public CurrencyService(ICurrencyRepository currencyRepository)
        {
            _currencyRepository = currencyRepository;
        }

        public async Task<IEnumerable<Currency>> GetCurrenciesAsync(long companyId, CancellationToken cancellationToken = default)
        {
            if (companyId <= 0)
            {
                throw new ArgumentOutOfRangeException(nameof(companyId));
            }

            return await _currencyRepository.GetCurrenciesAsync(companyId, cancellationToken);
        }

        public async Task<Currency> GetCurrencyByIdAsync(long currencyId, CancellationToken cancellationToken = default)
        {
            if (currencyId <= 0)
            {
                throw new ArgumentOutOfRangeException(nameof(currencyId));
            }

            return await _currencyRepository.GetCurrencyByIdAsync(currencyId, cancellationToken);
        }

        public async Task<long> CreateCurrencyAsync(Currency currency, CancellationToken cancellationToken = default)
        {
            ValidateCurrencyForSave(currency, requireCurrencyId: false);
            return await _currencyRepository.CreateCurrencyAsync(currency, cancellationToken);
        }

        public async Task<bool> UpdateCurrencyAsync(Currency currency, CancellationToken cancellationToken = default)
        {
            ValidateCurrencyForSave(currency, requireCurrencyId: true);
            return await _currencyRepository.UpdateCurrencyAsync(currency, cancellationToken);
        }

        public async Task<bool> DeleteCurrencyAsync(long currencyId, CancellationToken cancellationToken = default)
        {
            if (currencyId <= 0)
            {
                throw new ArgumentOutOfRangeException(nameof(currencyId));
            }

            return await _currencyRepository.DeleteCurrencyAsync(currencyId, cancellationToken);
        }

        private static void ValidateCurrencyForSave(Currency currency, bool requireCurrencyId)
        {
            if (currency == null)
            {
                throw new ArgumentNullException(nameof(currency));
            }

            if (requireCurrencyId && currency.CurrencyId <= 0)
            {
                throw new ArgumentException("CurrencyId is required for update.", nameof(currency));
            }

            if (currency.CompanyId <= 0)
            {
                throw new ArgumentException("CompanyId is required.", nameof(currency));
            }

            if (string.IsNullOrWhiteSpace(currency.CurrencyCode))
            {
                throw new ArgumentException("CurrencyCode is required.", nameof(currency));
            }

            if (string.IsNullOrWhiteSpace(currency.CurrencyName))
            {
                throw new ArgumentException("CurrencyName is required.", nameof(currency));
            }

            if (currency.ExchangeRate <= 0)
            {
                throw new ArgumentException("ExchangeRate must be greater than zero.", nameof(currency));
            }
        }
    }
}