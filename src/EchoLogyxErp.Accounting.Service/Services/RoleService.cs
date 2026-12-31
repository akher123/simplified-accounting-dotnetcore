using System.Collections.Generic;
using System.Threading;
using System.Threading.Tasks;
using EchoLogyxErp.Accounting.Data.Entities;
using EchoLogyxErp.Accounting.Data.Repository;

namespace EchoLogyxErp.Accounting.Service.Services;

public interface IRoleService
{
    Task<IEnumerable<Role>> GetRolesAsync(bool includeInactive = false, CancellationToken cancellationToken = default);

    Task<Role> GetRoleByIdAsync(long roleId, CancellationToken cancellationToken = default);
}

public class RoleService : IRoleService
{
    private readonly IRoleRepository _roleRepository;

    public RoleService(IRoleRepository roleRepository)
    {
        _roleRepository = roleRepository;
    }

    public async Task<IEnumerable<Role>> GetRolesAsync(bool includeInactive = false, CancellationToken cancellationToken = default)
    {
        return await _roleRepository.GetRolesAsync(includeInactive, cancellationToken);
    }

    public async Task<Role> GetRoleByIdAsync(long roleId, CancellationToken cancellationToken = default)
    {
        if (roleId <= 0)
        {
            throw new ArgumentOutOfRangeException(nameof(roleId));
        }

        return await _roleRepository.GetRoleByIdAsync(roleId, cancellationToken);
    }
}