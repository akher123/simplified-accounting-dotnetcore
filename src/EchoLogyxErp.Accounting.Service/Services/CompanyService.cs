using System.Collections.Generic;
using System.Threading;
using System.Threading.Tasks;
using EchoLogyxErp.Accounting.Data.Entities;
using EchoLogyxErp.Accounting.Data.Repository;

namespace EchoLogyxErp.Accounting.Service.Services
{
    public interface ICompanyService
    {
        Task<IEnumerable<Company>> GetCompaniesAsync(CancellationToken cancellationToken = default);

        Task<Company> GetCompanyByIdAsync(long companyId, CancellationToken cancellationToken = default);

        Task<long> CreateCompanyAsync(Company company, CancellationToken cancellationToken = default);

        Task<bool> UpdateCompanyAsync(Company company, CancellationToken cancellationToken = default);

        Task<bool> DeleteCompanyAsync(long companyId, CancellationToken cancellationToken = default);
    }

    public class CompanyService : ICompanyService
    {
        private readonly ICompanyRepository _companyRepository;

        public CompanyService(ICompanyRepository companyRepository)
        {
            _companyRepository = companyRepository;
        }

        public async Task<IEnumerable<Company>> GetCompaniesAsync(CancellationToken cancellationToken = default)
        {
            return await _companyRepository.GetCompaniesAsync(cancellationToken);
        }

        public async Task<Company> GetCompanyByIdAsync(long companyId, CancellationToken cancellationToken = default)
        {
            if (companyId <= 0)
            {
                throw new ArgumentOutOfRangeException(nameof(companyId));
            }

            return await _companyRepository.GetCompanyByIdAsync(companyId, cancellationToken);
        }

        public async Task<long> CreateCompanyAsync(Company company, CancellationToken cancellationToken = default)
        {
            ValidateCompanyForSave(company, requireCompanyId: false, isUpdate: false);
            return await _companyRepository.CreateCompanyAsync(company, cancellationToken);
        }

        public async Task<bool> UpdateCompanyAsync(Company company, CancellationToken cancellationToken = default)
        {
            ValidateCompanyForSave(company, requireCompanyId: true, isUpdate: true);
            return await _companyRepository.UpdateCompanyAsync(company, cancellationToken);
        }

        public async Task<bool> DeleteCompanyAsync(long companyId, CancellationToken cancellationToken = default)
        {
            if (companyId <= 0)
            {
                throw new ArgumentOutOfRangeException(nameof(companyId));
            }

            return await _companyRepository.DeleteCompanyAsync(companyId, cancellationToken);
        }

        private static void ValidateCompanyForSave(Company company, bool requireCompanyId, bool isUpdate)
        {
            if (company == null)
            {
                throw new ArgumentNullException(nameof(company));
            }

            if (requireCompanyId && company.CompanyId <= 0)
            {
                throw new ArgumentException("CompanyId is required for update.", nameof(company));
            }

            if (string.IsNullOrWhiteSpace(company.CompanyCode))
            {
                throw new ArgumentException("CompanyCode is required.", nameof(company));
            }

            if (string.IsNullOrWhiteSpace(company.CompanyName))
            {
                throw new ArgumentException("CompanyName is required.", nameof(company));
            }

            if (isUpdate)
            {
                if (company.UpdatedBy <= 0)
                {
                    throw new ArgumentException("UpdatedBy is required for update.", nameof(company));
                }
            }
            else if (company.CreatedBy <= 0)
            {
                throw new ArgumentException("CreatedBy is required for create.", nameof(company));
            }
        }
    }
}