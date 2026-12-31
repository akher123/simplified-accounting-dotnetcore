using EchoLogyxErp.Accounting.Data.Entities;
using EchoLogyxErp.Accounting.Service.Services;
using EchoLogyxErp.Accounting.Shared;
using EchoLogyxErp.Accounting.WebAPI.Models.Requests.MasterData;
using Microsoft.AspNetCore.Mvc;

namespace EchoLogyxErp.Accounting.WebAPI.Controllers;

[ApiController]
[Route(EchologyxRoutePrefix.CostCenterGroups)]
public class CostCenterGroupsController : BaseApiController<CostCenterGroupsController>
{
    private readonly ICostCenterGroupService costCenterGroupService;

    public CostCenterGroupsController(ICostCenterGroupService costCenterGroupService)
    {
        this.costCenterGroupService = costCenterGroupService;
    }

    [HttpGet("list")]
    public async Task<ActionResult<ResponseMessage<List<CostCenterGroup>>>> GetList(CancellationToken cancellationToken)
    {
        var groups = await costCenterGroupService.GetCostCenterGroupsAsync(LoggedInUser.CompanyId, cancellationToken);
        var list = groups.ToList();
        return Ok(new ResponseMessage<List<CostCenterGroup>>
        {
            Result = list,
            Total = list.Count,
        });
    }

    [HttpGet("{id:long}")]
    public async Task<ActionResult<ResponseMessage<CostCenterGroup>>> GetById(long id, CancellationToken cancellationToken)
    {
        CostCenterGroup group = await costCenterGroupService.GetCostCenterGroupByIdAsync(id, cancellationToken);
        return Ok(new ResponseMessage<CostCenterGroup> { Result = group });
    }

    [HttpPost]
    public async Task<ActionResult<ResponseMessage<long>>> Create(
        [FromBody] CostCenterGroupSaveRequest request,
        CancellationToken cancellationToken)
    {
        var group = new CostCenterGroup
        {
            CompanyId = LoggedInUser.CompanyId,
            GroupName = request.GroupName.Trim(),
            Remarks = request.Remarks?.Trim(),
        };

        long id = await costCenterGroupService.CreateCostCenterGroupAsync(group, cancellationToken);
        return Ok(new ResponseMessage<long> { Result = id });
    }

    [HttpPut("{id:long}")]
    public async Task<ActionResult<ResponseMessage<bool>>> Update(
        long id,
        [FromBody] CostCenterGroupSaveRequest request,
        CancellationToken cancellationToken)
    {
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
            return NotFound(new ResponseMessage<bool> { ErrorMessage = "Cost center group not found." });
        }

        return Ok(new ResponseMessage<bool> { Result = true });
    }

    [HttpDelete("{id:long}")]
    public async Task<ActionResult<ResponseMessage<bool>>> Delete(long id, CancellationToken cancellationToken)
    {
        bool deleted = await costCenterGroupService.DeleteCostCenterGroupAsync(id, cancellationToken);
        if (!deleted)
        {
            return NotFound(new ResponseMessage<bool> { ErrorMessage = "Cost center group not found." });
        }

        return Ok(new ResponseMessage<bool> { Result = true });
    }
}