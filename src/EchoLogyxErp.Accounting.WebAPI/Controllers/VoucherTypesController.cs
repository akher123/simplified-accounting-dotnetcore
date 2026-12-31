using EchoLogyxErp.Accounting.Data.Entities;
using EchoLogyxErp.Accounting.Service.Services;
using EchoLogyxErp.Accounting.Shared;
using EchoLogyxErp.Accounting.WebAPI.Models.Requests.MasterData;
using Microsoft.AspNetCore.Mvc;

namespace EchoLogyxErp.Accounting.WebAPI.Controllers;

[ApiController]
[Route(EchologyxRoutePrefix.VoucherTypes)]
public class VoucherTypesController : BaseApiController<VoucherTypesController>
{
    private readonly IVoucherTypeService voucherTypeService;

    public VoucherTypesController(IVoucherTypeService voucherTypeService)
    {
        this.voucherTypeService = voucherTypeService;
    }

    [HttpGet("list")]
    public async Task<ActionResult<ResponseMessage<List<VoucherType>>>> GetList(CancellationToken cancellationToken)
    {
        var types = await voucherTypeService.GetVoucherTypesAsync(cancellationToken);
        var list = types.ToList();
        return Ok(new ResponseMessage<List<VoucherType>>
        {
            Result = list,
            Total = list.Count,
        });
    }

    [HttpGet("{id:long}")]
    public async Task<ActionResult<ResponseMessage<VoucherType>>> GetById(long id, CancellationToken cancellationToken)
    {
        VoucherType voucherType = await voucherTypeService.GetVoucherTypeByIdAsync(id, cancellationToken);
        return Ok(new ResponseMessage<VoucherType> { Result = voucherType });
    }

    [HttpPost]
    public async Task<ActionResult<ResponseMessage<long>>> Create(
        [FromBody] VoucherTypeSaveRequest request,
        CancellationToken cancellationToken)
    {
        var voucherType = MapVoucherType(request);
        long id = await voucherTypeService.CreateVoucherTypeAsync(voucherType, cancellationToken);
        return Ok(new ResponseMessage<long> { Result = id });
    }

    [HttpPut("{id:long}")]
    public async Task<ActionResult<ResponseMessage<bool>>> Update(
        long id,
        [FromBody] VoucherTypeSaveRequest request,
        CancellationToken cancellationToken)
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

    [HttpDelete("{id:long}")]
    public async Task<ActionResult<ResponseMessage<bool>>> Delete(long id, CancellationToken cancellationToken)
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