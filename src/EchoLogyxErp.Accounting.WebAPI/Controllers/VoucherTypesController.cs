namespace EchoLogyxErp.Accounting.WebAPI.Controllers;

[Route(EchologyxRoutePrefix.VoucherTypes)]
public class VoucherTypesController : BaseApiController<VoucherTypesController>
{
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

    [HttpPost("create", Name = "VoucherTypes_Create")]
    [HttpPost]
    public async Task<ActionResult<ResponseMessage<long>>> Create([FromBody] VoucherTypeSaveRequest request,CancellationToken cancellationToken)
    {
        var voucherType = MapVoucherType(request);
        long id = await voucherTypeService.CreateVoucherTypeAsync(voucherType, cancellationToken);
        return Ok(new ResponseMessage<long> { Result = id });
    }

    [HttpPut("update-voucher-type/{id:long}")]
    public async Task<ActionResult<ResponseMessage<bool>>> UpdateVoucherTypeAsync(long id,[FromBody] VoucherTypeSaveRequest request,CancellationToken cancellationToken)
    {
        var voucherType = MapVoucherType(request);
        voucherType.VoucherTypeId = id;

        bool updated = await voucherTypeService.UpdateVoucherTypeAsync(voucherType, cancellationToken);
        if (!updated)
        {
            return NotFound(new ResponseMessage<bool> { ErrorMessage = "Voucher type not found." });
        }

        return Ok(new ResponseMessage<bool> { Result = true });
    }

    [HttpDelete("delete-voucher-type/{id:long}")]
    public async Task<ActionResult<ResponseMessage<bool>>> DeleteVoucherTypeAsync(long id, CancellationToken cancellationToken)
    {
        bool deleted = await voucherTypeService.DeleteVoucherTypeAsync(id, cancellationToken);
        if (!deleted)
        {
            return NotFound(new ResponseMessage<bool> { ErrorMessage = "Voucher type not found." });
        }

        return Ok(new ResponseMessage<bool> { Result = true });
    }

    private static VoucherType MapVoucherType(VoucherTypeSaveRequest request) => new()
    {
        TypeName = request.TypeName.Trim(),
        TypeCode = request.TypeCode.Trim(),
        Remarks = request.Remarks?.Trim(),
    };
}