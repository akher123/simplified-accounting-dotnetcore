using System.Collections.Generic;
using System.Threading;
using System.Threading.Tasks;
using EchoLogyxErp.Accounting.Data.Entities;
using EchoLogyxErp.Accounting.Data.Repository;

namespace EchoLogyxErp.Accounting.Service.Services
{
    public interface ICostCenterService
    {
        Task<IEnumerable<CostCenterListItem>> GetCostCentersAsync(long companyId, CancellationToken cancellationToken = default);

        Task<CostCenter> GetCostCenterByIdAsync(long costCenterId, CancellationToken cancellationToken = default);

        Task<long> CreateCostCenterAsync(CostCenter costCenter, CancellationToken cancellationToken = default);

        Task<bool> UpdateCostCenterAsync(CostCenter costCenter, CancellationToken cancellationToken = default);

        Task<bool> DeleteCostCenterAsync(long costCenterId, CancellationToken cancellationToken = default);
    }

    public class CostCenterService : ICostCenterService
    {
        private readonly ICostCenterRepository _costCenterRepository;
        private readonly ICostCenterGroupRepository _costCenterGroupRepository;

        public CostCenterService(
            ICostCenterRepository costCenterRepository,
            ICostCenterGroupRepository costCenterGroupRepository)
        {
            _costCenterRepository = costCenterRepository;
            _costCenterGroupRepository = costCenterGroupRepository;
        }

        public async Task<IEnumerable<CostCenterListItem>> GetCostCentersAsync(long companyId, CancellationToken cancellationToken = default)
        {
            if (companyId <= 0)
            {
                throw new ArgumentOutOfRangeException(nameof(companyId));
            }

            return await _costCenterRepository.GetCostCentersAsync(companyId, cancellationToken);
        }

        public async Task<CostCenter> GetCostCenterByIdAsync(long costCenterId, CancellationToken cancellationToken = default)
        {
            if (costCenterId <= 0)
            {
                throw new ArgumentOutOfRangeException(nameof(costCenterId));
            }

            return await _costCenterRepository.GetCostCenterByIdAsync(costCenterId, cancellationToken);
        }

        public async Task<long> CreateCostCenterAsync(CostCenter costCenter, CancellationToken cancellationToken = default)
        {
            ValidateCostCenterForSave(costCenter, requireCostCenterId: false);
            await EnsureGroupBelongsToCompanyAsync(costCenter.CompanyId, costCenter.CostCenterGroupId, cancellationToken);
            return await _costCenterRepository.CreateCostCenterAsync(costCenter, cancellationToken);
        }

        public async Task<bool> UpdateCostCenterAsync(CostCenter costCenter, CancellationToken cancellationToken = default)
        {
            ValidateCostCenterForSave(costCenter, requireCostCenterId: true);
            await EnsureGroupBelongsToCompanyAsync(costCenter.CompanyId, costCenter.CostCenterGroupId, cancellationToken);
            return await _costCenterRepository.UpdateCostCenterAsync(costCenter, cancellationToken);
        }

        public async Task<bool> DeleteCostCenterAsync(long costCenterId, CancellationToken cancellationToken = default)
        {
            if (costCenterId <= 0)
            {
                throw new ArgumentOutOfRangeException(nameof(costCenterId));
            }

            return await _costCenterRepository.DeleteCostCenterAsync(costCenterId, cancellationToken);
        }

        private async Task EnsureGroupBelongsToCompanyAsync(long companyId, long costCenterGroupId, CancellationToken cancellationToken)
        {
            var group = await _costCenterGroupRepository.GetCostCenterGroupByIdAsync(costCenterGroupId, cancellationToken);
            if (group == null || group.CompanyId != companyId)
            {
                throw new ArgumentException("The selected cost center group does not belong to the selected company.");
            }
        }

        private static void ValidateCostCenterForSave(CostCenter costCenter, bool requireCostCenterId)
        {
            if (costCenter == null)
            {
                throw new ArgumentNullException(nameof(costCenter));
            }

            if (requireCostCenterId && costCenter.CostCenterId <= 0)
            {
                throw new ArgumentException("CostCenterId is required for update.", nameof(costCenter));
            }

            if (costCenter.CompanyId <= 0)
            {
                throw new ArgumentException("CompanyId is required.", nameof(costCenter));
            }

            if (costCenter.CostCenterGroupId <= 0)
            {
                throw new ArgumentException("CostCenterGroupId is required.", nameof(costCenter));
            }

            if (string.IsNullOrWhiteSpace(costCenter.CostCenterName))
            {
                throw new ArgumentException("CostCenterName is required.", nameof(costCenter));
            }
        }
    }
}