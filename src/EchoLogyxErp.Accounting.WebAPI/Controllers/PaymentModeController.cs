namespace EchoLogyxErp.Accounting.WebAPI.Controllers;

[Route(EchologyxRoutePrefix.PaymentModes)]
public class PaymentModeController : BaseApiController<PaymentModeController>
{
    private const string DuplicateCodeMessage = "A payment mode with this code already exists.";
    private const string InUseMessage =
        "This payment mode cannot be deleted. It may be mapped to voucher types or used on vouchers.";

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
        PaymentMode mode = await FindCompanyPaymentModeAsync(id, cancellationToken);
        return Ok(new ResponseMessage<PaymentMode> { Result = mode });
    }

    [Authorize(Roles = RoleGroups.Administrators)]
    [HttpPost("create-payment-mode")]
    public async Task<ActionResult<ResponseMessage<long>>> CreatePaymentModeAsync([FromBody] PaymentModeSaveRequest request,CancellationToken cancellationToken)
    {
        var mode = MapPaymentMode(request);
        long id = await paymentModeService.CreatePaymentModeAsync(mode, cancellationToken);
        if (id <= 0)
        {
            return Conflict(new ResponseMessage<long> { ErrorMessage = DuplicateCodeMessage });
        }

        return Ok(new ResponseMessage<long> { Result = id });
    }

    [Authorize(Roles = RoleGroups.Administrators)]
    [HttpPut("update-payment-mode/{id:long}")]
    public async Task<ActionResult<ResponseMessage<bool>>> UpdatePaymentModeAsync(long id,[FromBody] PaymentModeSaveRequest request,CancellationToken cancellationToken)
    {
        if (await FindCompanyPaymentModeAsync(id, cancellationToken) is null)
        {
            return PaymentModeNotFound();
        }

        var mode = MapPaymentMode(request);
        mode.PaymentModeId = id;

        bool updated = await paymentModeService.UpdatePaymentModeAsync(mode, cancellationToken);
        if (!updated)
        {
            return Conflict(new ResponseMessage<bool> { ErrorMessage = DuplicateCodeMessage });
        }

        return Ok(new ResponseMessage<bool> { Result = true });
    }

    [Authorize(Roles = RoleGroups.Administrators)]
    [HttpDelete("delete-payment-mode/{id:long}")]
    public async Task<ActionResult<ResponseMessage<bool>>> DeletePaymentModeAsync(long id, CancellationToken cancellationToken)
    {
        if (await FindCompanyPaymentModeAsync(id, cancellationToken) is null)
        {
            return PaymentModeNotFound();
        }

        bool deleted = await paymentModeService.DeletePaymentModeAsync(id, cancellationToken);
        if (!deleted)
        {
            return Conflict(new ResponseMessage<bool> { ErrorMessage = InUseMessage });
        }

        return Ok(new ResponseMessage<bool> { Result = true });
    }

    private async Task<PaymentMode> FindCompanyPaymentModeAsync(long id, CancellationToken cancellationToken)
    {
        PaymentMode mode = await paymentModeService.GetPaymentModeByIdAsync(id, cancellationToken);
        return mode?.CompanyId == LoggedInUser.CompanyId ? mode : null;
    }

    private NotFoundObjectResult PaymentModeNotFound() =>
        NotFound(new ResponseMessage<bool> { ErrorMessage = "Payment mode not found." });

    private PaymentMode MapPaymentMode(PaymentModeSaveRequest request) => new()
    {
        CompanyId = LoggedInUser.CompanyId,
        ModeName = request.ModeName.Trim(),
        ModeCode = request.ModeCode.Trim(),
        ShortName = request.ShortName?.Trim(),
        Remarks = request.Remarks?.Trim(),
    };
}