using EchoLogyxErp.Accounting.WebAPI.Security;
using Microsoft.AspNetCore.Authorization;

namespace EchoLogyxErp.Accounting.WebAPI.Controllers;

[Route(EchologyxRoutePrefix.CostCenters)]
public class CostCentersController : BaseApiController<CostCentersController>
{
    private readonly ICostCenterService costCenterService;

    public CostCentersController(ICostCenterService costCenterService)
    {
        this.costCenterService = costCenterService;
    }

    [HttpGet("get-cost-centers")]
    public async Task<ActionResult<ResponseMessage<List<CostCenterListItem>>>> GetCostCentersAsync(CancellationToken cancellationToken)
    {
        var items = await costCenterService.GetCostCentersAsync(LoggedInUser.CompanyId, cancellationToken);
        var list = items.ToList();
        return Ok(new ResponseMessage<List<CostCenterListItem>>
        {
            Result = list,
            Total = list.Count,
        });
    }

    [HttpGet("get-cost-center-by-id/{id:long}")]
    public async Task<ActionResult<ResponseMessage<CostCenter>>> GetCostCenterByIdAsync(long id, CancellationToken cancellationToken)
    {
        CostCenter costCenter = await costCenterService.GetCostCenterByIdAsync(id, cancellationToken);
        return Ok(new ResponseMessage<CostCenter> { Result = costCenter });
    }

    [Authorize(Roles = RoleGroups.Administrators)]
    [HttpPost("create-cost-center")]
    public async Task<ActionResult<ResponseMessage<long>>> CreateCostCenterAsync([FromBody] CostCenterSaveRequest request,CancellationToken cancellationToken)
    {
        var costCenter = MapCostCenter(request);
        long id = await costCenterService.CreateCostCenterAsync(costCenter, cancellationToken);
        return Ok(new ResponseMessage<long> { Result = id });
    }

    [Authorize(Roles = RoleGroups.Administrators)]
    [HttpPut("update-cost-center/{id:long}")]
    public async Task<ActionResult<ResponseMessage<bool>>> UpdateCostCenterAsync(long id,[FromBody] CostCenterSaveRequest request,CancellationToken cancellationToken)
    {
        var costCenter = MapCostCenter(request);
        costCenter.CostCenterId = id;

        bool updated = await costCenterService.UpdateCostCenterAsync(costCenter, cancellationToken);
        if (!updated)
        {
            return NotFound(new ResponseMessage<bool> { ErrorMessage = "Cost center not found." });
        }

        return Ok(new ResponseMessage<bool> { Result = true });
    }

    [Authorize(Roles = RoleGroups.Administrators)]
    [HttpDelete("delete-cost-center/{id:long}")]
    public async Task<ActionResult<ResponseMessage<bool>>> DeleteCostCenterAsync(long id, CancellationToken cancellationToken)
    {
        bool deleted = await costCenterService.DeleteCostCenterAsync(id, cancellationToken);
        if (!deleted)
        {
            return NotFound(new ResponseMessage<bool> { ErrorMessage = "Cost center not found." });
        }

        return Ok(new ResponseMessage<bool> { Result = true });
    }

    private CostCenter MapCostCenter(CostCenterSaveRequest request) => new()
    {
        CompanyId = LoggedInUser.CompanyId,
        CostCenterGroupId = request.CostCenterGroupId,
        CostCenterCode = request.CostCenterCode.Trim(),
        CostCenterName = request.CostCenterName.Trim(),
        Remarks = request.Remarks?.Trim(),
    };
}