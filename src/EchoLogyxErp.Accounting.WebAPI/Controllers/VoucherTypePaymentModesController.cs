using EchoLogyxErp.Accounting.Data.Entities;
using EchoLogyxErp.Accounting.Service.Services;
using EchoLogyxErp.Accounting.Shared;
using EchoLogyxErp.Accounting.WebAPI.Models.Requests.MasterData;
using Microsoft.AspNetCore.Mvc;

namespace EchoLogyxErp.Accounting.WebAPI.Controllers;

[ApiController]
[Route(EchologyxRoutePrefix.VoucherTypePaymentModes)]
public class VoucherTypePaymentModesController : BaseApiController<VoucherTypePaymentModesController>
{
    private readonly IVoucherTypePaymentModeService voucherTypePaymentModeService;

    public VoucherTypePaymentModesController(IVoucherTypePaymentModeService voucherTypePaymentModeService)
    {
        this.voucherTypePaymentModeService = voucherTypePaymentModeService;
    }

    [HttpGet("list")]
    public async Task<ActionResult<ResponseMessage<List<VoucherTypePaymentModeListItem>>>> GetMappings(
        [FromQuery] long? voucherTypeId,
        CancellationToken cancellationToken)
    {
        var mappings = await voucherTypePaymentModeService.GetVoucherTypePaymentModesAsync(
            LoggedInUser.CompanyId,
            voucherTypeId,
            cancellationToken);

        var list = mappings.ToList();
        return Ok(new ResponseMessage<List<VoucherTypePaymentModeListItem>>
        {
            Result = list,
            Total = list.Count,
        });
    }

    [HttpGet("mapped-mode-ids")]
    public async Task<ActionResult<ResponseMessage<List<long>>>> GetMappedModeIds(
        [FromQuery] long voucherTypeId,
        CancellationToken cancellationToken)
    {
        var ids = await voucherTypePaymentModeService.GetMappedPaymentModeIdsAsync(
            LoggedInUser.CompanyId,
            voucherTypeId,
            cancellationToken);

        var list = ids.ToList();
        return Ok(new ResponseMessage<List<long>>
        {
            Result = list,
            Total = list.Count,
        });
    }

    [HttpPut("set-mapped-modes")]
    public async Task<ActionResult<ResponseMessage<bool>>> SetMappedModes(
        [FromBody] SetMappedPaymentModesRequest request,
        CancellationToken cancellationToken)
    {
        bool ok = await voucherTypePaymentModeService.SetMappedPaymentModesAsync(
            LoggedInUser.CompanyId,
            request.VoucherTypeId,
            request.PaymentModeIds,
            cancellationToken);

        if (!ok)
        {
            return BadRequest(new ResponseMessage<bool> { ErrorMessage = "Payment mode mapping could not be saved." });
        }

        return Ok(new ResponseMessage<bool> { Result = true });
    }

    [HttpDelete("{id:long}")]
    public async Task<ActionResult<ResponseMessage<bool>>> DeleteMapping(long id, CancellationToken cancellationToken)
    {
        bool deleted = await voucherTypePaymentModeService.DeleteVoucherTypePaymentModeAsync(id, cancellationToken);
        if (!deleted)
        {
            return NotFound(new ResponseMessage<bool> { ErrorMessage = "Mapping not found." });
        }

        return Ok(new ResponseMessage<bool> { Result = true });
    }
}