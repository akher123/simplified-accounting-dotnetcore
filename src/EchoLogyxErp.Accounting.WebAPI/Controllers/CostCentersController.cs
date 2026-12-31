using EchoLogyxErp.Accounting.Data.Entities;
using EchoLogyxErp.Accounting.Service.Services;
using EchoLogyxErp.Accounting.Shared;
using EchoLogyxErp.Accounting.WebAPI.Models.Requests.MasterData;
using Microsoft.AspNetCore.Mvc;

namespace EchoLogyxErp.Accounting.WebAPI.Controllers;

[ApiController]
[Route(EchologyxRoutePrefix.CostCenters)]
public class CostCentersController : BaseApiController<CostCentersController>
{
    private readonly ICostCenterService costCenterService;

    public CostCentersController(ICostCenterService costCenterService)
    {
        this.costCenterService = costCenterService;
    }

    [HttpGet("list")]
    public async Task<ActionResult<ResponseMessage<List<CostCenterListItem>>>> GetList(CancellationToken cancellationToken)
    {
        var items = await costCenterService.GetCostCentersAsync(LoggedInUser.CompanyId, cancellationToken);
        var list = items.ToList();
        return Ok(new ResponseMessage<List<CostCenterListItem>>
        {
            Result = list,
            Total = list.Count,
        });
    }

    [HttpGet("{id:long}")]
    public async Task<ActionResult<ResponseMessage<CostCenter>>> GetById(long id, CancellationToken cancellationToken)
    {
        CostCenter costCenter = await costCenterService.GetCostCenterByIdAsync(id, cancellationToken);
        return Ok(new ResponseMessage<CostCenter> { Result = costCenter });
    }

    [HttpPost]
    public async Task<ActionResult<ResponseMessage<long>>> Create(
        [FromBody] CostCenterSaveRequest request,
        CancellationToken cancellationToken)
    {
        var costCenter = MapCostCenter(request);
        long id = await costCenterService.CreateCostCenterAsync(costCenter, cancellationToken);
        return Ok(new ResponseMessage<long> { Result = id });
    }

    [HttpPut("{id:long}")]
    public async Task<ActionResult<ResponseMessage<bool>>> Update(
        long id,
        [FromBody] CostCenterSaveRequest request,
        CancellationToken cancellationToken)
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

    [HttpDelete("{id:long}")]
    public async Task<ActionResult<ResponseMessage<bool>>> Delete(long id, CancellationToken cancellationToken)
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