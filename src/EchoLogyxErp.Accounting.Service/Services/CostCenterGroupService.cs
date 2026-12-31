using System.Collections.Generic;
using System.Threading;
using System.Threading.Tasks;
using EchoLogyxErp.Accounting.Data.Entities;
using EchoLogyxErp.Accounting.Data.Repository;

namespace EchoLogyxErp.Accounting.Service.Services;

public interface ICostCenterGroupService
{
    Task<IEnumerable<CostCenterGroup>> GetCostCenterGroupsAsync(long companyId, CancellationToken cancellationToken = default);

    Task<CostCenterGroup> GetCostCenterGroupByIdAsync(long costCenterGroupId, CancellationToken cancellationToken = default);

    Task<long> CreateCostCenterGroupAsync(CostCenterGroup group, CancellationToken cancellationToken = default);

    Task<bool> UpdateCostCenterGroupAsync(CostCenterGroup group, CancellationToken cancellationToken = default);

    Task<bool> DeleteCostCenterGroupAsync(long costCenterGroupId, CancellationToken cancellationToken = default);
}

public class CostCenterGroupService : ICostCenterGroupService
{
    private readonly ICostCenterGroupRepository _costCenterGroupRepository;

    public CostCenterGroupService(ICostCenterGroupRepository costCenterGroupRepository)
    {
        _costCenterGroupRepository = costCenterGroupRepository;
    }

    public async Task<IEnumerable<CostCenterGroup>> GetCostCenterGroupsAsync(long companyId, CancellationToken cancellationToken = default)
    {
        if (companyId <= 0)
        {
            throw new ArgumentOutOfRangeException(nameof(companyId));
        }

        return await _costCenterGroupRepository.GetCostCenterGroupsAsync(companyId, cancellationToken);
    }

    public async Task<CostCenterGroup> GetCostCenterGroupByIdAsync(long costCenterGroupId, CancellationToken cancellationToken = default)
    {
        if (costCenterGroupId <= 0)
        {
            throw new ArgumentOutOfRangeException(nameof(costCenterGroupId));
        }

        return await _costCenterGroupRepository.GetCostCenterGroupByIdAsync(costCenterGroupId, cancellationToken);
    }

    public async Task<long> CreateCostCenterGroupAsync(CostCenterGroup group, CancellationToken cancellationToken = default)
    {
        ValidateGroupForSave(group, requireId: false);
        return await _costCenterGroupRepository.CreateCostCenterGroupAsync(group, cancellationToken);
    }

    public async Task<bool> UpdateCostCenterGroupAsync(CostCenterGroup group, CancellationToken cancellationToken = default)
    {
        ValidateGroupForSave(group, requireId: true);
        return await _costCenterGroupRepository.UpdateCostCenterGroupAsync(group, cancellationToken);
    }

    public async Task<bool> DeleteCostCenterGroupAsync(long costCenterGroupId, CancellationToken cancellationToken = default)
    {
        if (costCenterGroupId <= 0)
        {
            throw new ArgumentOutOfRangeException(nameof(costCenterGroupId));
        }

        return await _costCenterGroupRepository.DeleteCostCenterGroupAsync(costCenterGroupId, cancellationToken);
    }

    private static void ValidateGroupForSave(CostCenterGroup group, bool requireId)
    {
        if (group == null)
        {
            throw new ArgumentNullException(nameof(group));
        }

        if (requireId && group.CostCenterGroupId <= 0)
        {
            throw new ArgumentException("CostCenterGroupId is required for update.", nameof(group));
        }

        if (group.CompanyId <= 0)
        {
            throw new ArgumentException("CompanyId is required.", nameof(group));
        }

        if (string.IsNullOrWhiteSpace(group.GroupName))
        {
            throw new ArgumentException("GroupName is required.", nameof(group));
        }
    }
}