namespace EchoLogyxErp.Accounting.WebAPI.Controllers;

[Route(EchologyxRoutePrefix.VoucherTypes)]
public class VoucherTypesController : BaseApiController<VoucherTypesController>
{
    private const string DuplicateCodeMessage = "A voucher type with this code already exists.";
    private const string InUseMessage = "This voucher type cannot be deleted because it is in use.";

    private readonly IVoucherTypeService voucherTypeService;

    public VoucherTypesController(IVoucherTypeService voucherTypeService)
    {
        this.voucherTypeService = voucherTypeService;
    }

    [HttpGet("get-voucher-types")]
    public async Task<ActionResult<ResponseMessage<List<VoucherType>>>> GetVoucherTypesAsync(CancellationToken cancellationToken)
    {
        var types = await voucherTypeService.GetVoucherTypesAsync(cancellationToken);
        var list = types.ToList();
        return Ok(new ResponseMessage<List<VoucherType>>
        {
            Result = list,
            Total = list.Count,
        });
    }

    [HttpGet("get-voucher-type-by-id/{id:long}")]
    public async Task<ActionResult<ResponseMessage<VoucherType>>> GetVoucherTypeByIdAsync(long id, CancellationToken cancellationToken)
    {
        VoucherType voucherType = await voucherTypeService.GetVoucherTypeByIdAsync(id, cancellationToken);
        return Ok(new ResponseMessage<VoucherType> { Result = voucherType });
    }

    [Authorize(Roles = RoleGroups.Administrators)]
    [HttpPost("create", Name = "VoucherTypes_Create")]
    public async Task<ActionResult<ResponseMessage<long>>> Create([FromBody] VoucherTypeSaveRequest request,CancellationToken cancellationToken)
    {
        var voucherType = MapVoucherType(request);
        long id = await voucherTypeService.CreateVoucherTypeAsync(voucherType, cancellationToken);
        if (id <= 0)
        {
            return Conflict(new ResponseMessage<long> { ErrorMessage = DuplicateCodeMessage });
        }

        return Ok(new ResponseMessage<long> { Result = id });
    }

    [Authorize(Roles = RoleGroups.Administrators)]
    [HttpPut("update-voucher-type/{id:long}")]
    public async Task<ActionResult<ResponseMessage<bool>>> UpdateVoucherTypeAsync(long id,[FromBody] VoucherTypeSaveRequest request,CancellationToken cancellationToken)
    {
        var voucherType = MapVoucherType(request);
        voucherType.VoucherTypeId = id;

        bool updated = await voucherTypeService.UpdateVoucherTypeAsync(voucherType, cancellationToken);
        if (!updated)
        {
            return await RejectedAsync(id, DuplicateCodeMessage, cancellationToken);
        }

        return Ok(new ResponseMessage<bool> { Result = true });
    }

    [Authorize(Roles = RoleGroups.Administrators)]
    [HttpDelete("delete-voucher-type/{id:long}")]
    public async Task<ActionResult<ResponseMessage<bool>>> DeleteVoucherTypeAsync(long id, CancellationToken cancellationToken)
    {
        bool deleted = await voucherTypeService.DeleteVoucherTypeAsync(id, cancellationToken);
        if (!deleted)
        {
            return await RejectedAsync(id, InUseMessage, cancellationToken);
        }

        return Ok(new ResponseMessage<bool> { Result = true });
    }

    private async Task<ActionResult<ResponseMessage<bool>>> RejectedAsync(long id, string conflictMessage, CancellationToken cancellationToken)
    {
        VoucherType voucherType = await voucherTypeService.GetVoucherTypeByIdAsync(id, cancellationToken);
        if (voucherType is null)
        {
            return NotFound(new ResponseMessage<bool> { ErrorMessage = "Voucher type not found." });
        }

        return Conflict(new ResponseMessage<bool> { ErrorMessage = conflictMessage });
    }

    private static VoucherType MapVoucherType(VoucherTypeSaveRequest request) => new()
    {
        TypeName = request.TypeName.Trim(),
        TypeCode = request.TypeCode.Trim(),
        Remarks = request.Remarks?.Trim(),
    };
}