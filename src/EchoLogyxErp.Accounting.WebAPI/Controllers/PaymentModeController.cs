namespace EchoLogyxErp.Accounting.WebAPI.Controllers;

[Route(EchologyxRoutePrefix.PaymentModes)]
public class PaymentModeController : BaseApiController<PaymentModeController>
{
    private readonly IPaymentModeService paymentModeService;

    public PaymentModeController(IPaymentModeService paymentModeService)
    {
        this.paymentModeService = paymentModeService;
    }

    [HttpGet("get-payment-modes")]
    public async Task<ActionResult<ResponseMessage<List<PaymentMode>>>> GetPaymentModesAsync(CancellationToken cancellationToken)
    {
        var modes = await paymentModeService.GetPaymentModesAsync(LoggedInUser.CompanyId, cancellationToken);
        return Ok(new ResponseMessage<List<PaymentMode>>{ Result = modes.ToList()});
    }

    [HttpGet("get-payment-mode-by-id/{id:long}")]
    public async Task<ActionResult<ResponseMessage<PaymentMode>>> GetPaymentModeByIdAsync(long id, CancellationToken cancellationToken)
    {
        PaymentMode mode = await paymentModeService.GetPaymentModeByIdAsync(id, cancellationToken);
        return Ok(new ResponseMessage<PaymentMode> { Result = mode });
    }

    [HttpPost("create-payment-mode")]
    public async Task<ActionResult<ResponseMessage<long>>> CreatePaymentModeAsync([FromBody] PaymentModeSaveRequest request,CancellationToken cancellationToken)
    {
        var mode = MapPaymentMode(request);
        long id = await paymentModeService.CreatePaymentModeAsync(mode, cancellationToken);
        return Ok(new ResponseMessage<long> { Result = id });
    }

    [HttpPut("update-payment-mode/{id:long}")]
    public async Task<ActionResult<ResponseMessage<bool>>> UpdatePaymentModeAsync(long id,[FromBody] PaymentModeSaveRequest request,CancellationToken cancellationToken)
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

    [HttpDelete("delete-payment-mode/{id:long}")]
    public async Task<ActionResult<ResponseMessage<bool>>> DeletePaymentModeAsync(long id, CancellationToken cancellationToken)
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