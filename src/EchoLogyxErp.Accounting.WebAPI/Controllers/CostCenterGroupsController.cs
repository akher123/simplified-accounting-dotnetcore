using EchoLogyxErp.Accounting.WebAPI.Security;
using Microsoft.AspNetCore.Authorization;

namespace EchoLogyxErp.Accounting.WebAPI.Controllers;

[Route(EchologyxRoutePrefix.CostCenterGroups)]
public class CostCenterGroupsController : BaseApiController<CostCenterGroupsController>
{
    private const string DuplicateNameMessage = "A cost center group with this name already exists.";
    private const string HasCentersMessage = "This group cannot be deleted because it still has cost centers.";

    private readonly ICostCenterGroupService costCenterGroupService;

    public CostCenterGroupsController(ICostCenterGroupService costCenterGroupService)
    {
        this.costCenterGroupService = costCenterGroupService;
    }

    [HttpGet("get-cost-center-groups")]
    public async Task<ActionResult<ResponseMessage<List<CostCenterGroup>>>> GetCostCenterGroupsAsync(CancellationToken cancellationToken)
    {
        var groups = await costCenterGroupService.GetCostCenterGroupsAsync(LoggedInUser.CompanyId, cancellationToken);
        var list = groups.ToList();
        return Ok(new ResponseMessage<List<CostCenterGroup>>
        {
            Result = list,
            Total = list.Count,
        });
    }

    [HttpGet("get-cost-center-group-by-id/{id:long}")]
    public async Task<ActionResult<ResponseMessage<CostCenterGroup>>> GetCostCenterGroupByIdAsync(long id, CancellationToken cancellationToken)
    {
        CostCenterGroup group = await FindCompanyGroupAsync(id, cancellationToken);
        return Ok(new ResponseMessage<CostCenterGroup> { Result = group });
    }

    [Authorize(Roles = RoleGroups.Administrators)]
    [HttpPost("create-cost-center-group")]
    public async Task<ActionResult<ResponseMessage<long>>> CreateCostCenterGroupAsync([FromBody] CostCenterGroupSaveRequest request,CancellationToken cancellationToken)
    {
        var group = new CostCenterGroup
        {
            CompanyId = LoggedInUser.CompanyId,
            GroupName = request.GroupName.Trim(),
            Remarks = request.Remarks?.Trim(),
        };

        long id = await costCenterGroupService.CreateCostCenterGroupAsync(group, cancellationToken);
        if (id <= 0)
        {
            return Conflict(new ResponseMessage<long> { ErrorMessage = DuplicateNameMessage });
        }

        return Ok(new ResponseMessage<long> { Result = id });
    }

    [Authorize(Roles = RoleGroups.Administrators)]
    [HttpPut("update-cost-center-group/{id:long}")]
    public async Task<ActionResult<ResponseMessage<bool>>> UpdateCostCenterGroupAsync(long id,[FromBody] CostCenterGroupSaveRequest request,CancellationToken cancellationToken)
    {
        if (await FindCompanyGroupAsync(id, cancellationToken) is null)
        {
            return GroupNotFound();
        }

        var group = new CostCenterGroup
        {
            CostCenterGroupId = id,
            CompanyId = LoggedInUser.CompanyId,
            GroupName = request.GroupName.Trim(),
            Remarks = request.Remarks?.Trim(),
        };

        bool updated = await costCenterGroupService.UpdateCostCenterGroupAsync(group, cancellationToken);
        if (!updated)
        {
            return Conflict(new ResponseMessage<bool> { ErrorMessage = DuplicateNameMessage });
        }

        return Ok(new ResponseMessage<bool> { Result = true });
    }

    [Authorize(Roles = RoleGroups.Administrators)]
    [HttpDelete("delete-cost-center-group/{id:long}")]
    public async Task<ActionResult<ResponseMessage<bool>>> DeleteCostCenterGroupAsync(long id, CancellationToken cancellationToken)
    {
        if (await FindCompanyGroupAsync(id, cancellationToken) is null)
        {
            return GroupNotFound();
        }

        bool deleted = await costCenterGroupService.DeleteCostCenterGroupAsync(id, cancellationToken);
        if (!deleted)
        {
            return Conflict(new ResponseMessage<bool> { ErrorMessage = HasCentersMessage });
        }

        return Ok(new ResponseMessage<bool> { Result = true });
    }

    // The by-id, update and delete procedures do not filter by company, so it is checked here.
    private async Task<CostCenterGroup> FindCompanyGroupAsync(long id, CancellationToken cancellationToken)
    {
        CostCenterGroup group = await costCenterGroupService.GetCostCenterGroupByIdAsync(id, cancellationToken);
        return group?.CompanyId == LoggedInUser.CompanyId ? group : null;
    }

    private NotFoundObjectResult GroupNotFound() =>
        NotFound(new ResponseMessage<bool> { ErrorMessage = "Cost center group not found." });
}