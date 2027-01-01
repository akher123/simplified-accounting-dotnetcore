namespace EchoLogyxErp.Accounting.WebAPI.Controllers;

[Route(EchologyxRoutePrefix.VoucherTypePaymentModes)]
public class VoucherTypePaymentModesController : BaseApiController<VoucherTypePaymentModesController>
{
    private readonly IVoucherTypePaymentModeService voucherTypePaymentModeService;

    public VoucherTypePaymentModesController(IVoucherTypePaymentModeService voucherTypePaymentModeService)
    {
        this.voucherTypePaymentModeService = voucherTypePaymentModeService;
    }

    [HttpGet("get-voucher-type-payment-modes-by-voucherTypeId")]
    public async Task<ActionResult<ResponseMessage<List<VoucherTypePaymentModeListItem>>>> GetVoucherTypePaymentModesAsync([FromQuery] long? voucherTypeId,CancellationToken cancellationToken)
    {
        var mappings = await voucherTypePaymentModeService.GetVoucherTypePaymentModesAsync(LoggedInUser.CompanyId,voucherTypeId,cancellationToken);
        return Ok(new ResponseMessage<List<VoucherTypePaymentModeListItem>>
        {
            Result = mappings.ToList()
        });
    }

    [HttpGet("get-mapped-mode-ids")]
    public async Task<ActionResult<ResponseMessage<List<long>>>> GetMappedPaymentModeIdsAsync([FromQuery] long voucherTypeId,CancellationToken cancellationToken)
    {
        var ids = await voucherTypePaymentModeService.GetMappedPaymentModeIdsAsync(LoggedInUser.CompanyId,voucherTypeId,cancellationToken);

        var list = ids.ToList();
        return Ok(new ResponseMessage<List<long>>
        {
            Result = list,
            Total = list.Count,
        });
    }

    [Authorize(Roles = RoleGroups.Administrators)]
    [HttpPut("set-mapped-modes")]
    public async Task<ActionResult<ResponseMessage<bool>>> SetMappedModes([FromBody] SetMappedPaymentModesRequest request, CancellationToken cancellationToken)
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

    [Authorize(Roles = RoleGroups.Administrators)]
    [HttpDelete("delete/{id:long}")]
    public async Task<ActionResult<ResponseMessage<bool>>> DeleteMapping(long id, CancellationToken cancellationToken)
    {
        bool deleted = await voucherTypePaymentModeService.DeleteVoucherTypePaymentModeAsync(id, LoggedInUser.CompanyId, cancellationToken);
        if (!deleted)
        {
            return NotFound(new ResponseMessage<bool> { ErrorMessage = "Mapping not found." });
        }

        return Ok(new ResponseMessage<bool> { Result = true });
    }
}