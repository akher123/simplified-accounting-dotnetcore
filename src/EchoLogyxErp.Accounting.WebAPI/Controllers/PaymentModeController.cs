using EchoLogyxErp.Accounting.Data.Entities;
using EchoLogyxErp.Accounting.Service.Services;
using EchoLogyxErp.Accounting.Shared;
using EchoLogyxErp.Accounting.WebAPI.Models.Requests.MasterData;
using Microsoft.AspNetCore.Mvc;

namespace EchoLogyxErp.Accounting.WebAPI.Controllers;

[ApiController]
[Route(EchologyxRoutePrefix.PaymentModes)]
public class PaymentModeController : BaseApiController<PaymentModeController>
{
    private readonly IPaymentModeService paymentModeService;

    public PaymentModeController(IPaymentModeService paymentModeService)
    {
        this.paymentModeService = paymentModeService;
    }

    [HttpGet("list")]
    public async Task<ActionResult<ResponseMessage<List<PaymentMode>>>> GetList(CancellationToken cancellationToken)
    {
        var modes = await paymentModeService.GetPaymentModesAsync(LoggedInUser.CompanyId, cancellationToken);
        var list = modes.ToList();
        return Ok(new ResponseMessage<List<PaymentMode>>
        {
            Result = list,
            Total = list.Count,
        });
    }

    [HttpGet("{id:long}")]
    public async Task<ActionResult<ResponseMessage<PaymentMode>>> GetById(long id, CancellationToken cancellationToken)
    {
        PaymentMode mode = await paymentModeService.GetPaymentModeByIdAsync(id, cancellationToken);
        return Ok(new ResponseMessage<PaymentMode> { Result = mode });
    }

    [HttpPost]
    public async Task<ActionResult<ResponseMessage<long>>> Create(
        [FromBody] PaymentModeSaveRequest request,
        CancellationToken cancellationToken)
    {
        var mode = MapPaymentMode(request);
        long id = await paymentModeService.CreatePaymentModeAsync(mode, cancellationToken);
        return Ok(new ResponseMessage<long> { Result = id });
    }

    [HttpPut("{id:long}")]
    public async Task<ActionResult<ResponseMessage<bool>>> Update(
        long id,
        [FromBody] PaymentModeSaveRequest request,
        CancellationToken cancellationToken)
    {
        var mode = MapPaymentMode(request);
        mode.PaymentModeId = id;

        bool updated = await paymentModeService.UpdatePaymentModeAsync(mode, cancellationToken);
        if (!updated)
        {
            return NotFound(new ResponseMessage<bool> { ErrorMessage = "Payment mode not found." });
        }

        return Ok(new ResponseMessage<bool> { Result = true });
    }

    [HttpDelete("{id:long}")]
    public async Task<ActionResult<ResponseMessage<bool>>> Delete(long id, CancellationToken cancellationToken)
    {
        bool deleted = await paymentModeService.DeletePaymentModeAsync(id, cancellationToken);
        if (!deleted)
        {
            return NotFound(new ResponseMessage<bool> { ErrorMessage = "Payment mode not found." });
        }

        return Ok(new ResponseMessage<bool> { Result = true });
    }

    private PaymentMode MapPaymentMode(PaymentModeSaveRequest request) => new()
    {
        CompanyId = LoggedInUser.CompanyId,
        ModeName = request.ModeName.Trim(),
        ModeCode = request.ModeCode.Trim(),
        ShortName = request.ShortName?.Trim(),
        Remarks = request.Remarks?.Trim(),
    };
}