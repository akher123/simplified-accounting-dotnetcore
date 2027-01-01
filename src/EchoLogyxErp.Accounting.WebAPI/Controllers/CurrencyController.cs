namespace EchoLogyxErp.Accounting.WebAPI.Controllers;

[Route(EchologyxRoutePrefix.Currencies)]
public class CurrencyController : BaseApiController<CurrencyController>
{
    private const string DuplicateCodeMessage = "A currency with this code already exists.";

    private readonly ICurrencyService currencyService;

    public CurrencyController(ICurrencyService currencyService)
    {
        this.currencyService = currencyService;
    }

    [HttpGet("get-currencies")]
    public async Task<ActionResult<ResponseMessage<List<Currency>>>> GetCurrenciesAsync(CancellationToken cancellationToken)
    {
        var currencies = await currencyService.GetCurrenciesAsync(LoggedInUser.CompanyId, cancellationToken);
        var list = currencies.ToList();
        return Ok(new ResponseMessage<List<Currency>>
        {
            Result = list,
            Total = list.Count,
        });
    }

    [HttpGet("get-currency-by-id/{id:long}")]
    public async Task<ActionResult<ResponseMessage<Currency>>> GetCurrencyByIdAsync(long id, CancellationToken cancellationToken)
    {
        Currency currency = await currencyService.GetCurrencyByIdAsync(id, cancellationToken);
        return Ok(new ResponseMessage<Currency> { Result = currency });
    }

    [HttpPost("create-currency")]
    public async Task<ActionResult<ResponseMessage<long>>> CreateCurrencyAsync([FromBody] CurrencySaveRequest request,CancellationToken cancellationToken)
    {
        var currency = MapCurrency(request);
        long id = await currencyService.CreateCurrencyAsync(currency, cancellationToken);

        // The stored procedure returns 0 instead of raising an error for a duplicate code.
        if (id <= 0)
        {
            return Conflict(new ResponseMessage<long> { ErrorMessage = DuplicateCodeMessage });
        }

        return Ok(new ResponseMessage<long> { Result = id });
    }

    [HttpPut("update-currency/{id:long}")]
    public async Task<ActionResult<ResponseMessage<bool>>> UpdateCurrencyAsync(long id,[FromBody] CurrencySaveRequest request,CancellationToken cancellationToken)
    {
        var currency = MapCurrency(request);
        currency.CurrencyId = id;

        bool updated = await currencyService.UpdateCurrencyAsync(currency, cancellationToken);
        if (!updated)
        {
            return await RejectedAsync(id, DuplicateCodeMessage, cancellationToken);
        }

        return Ok(new ResponseMessage<bool> { Result = true });
    }

    [HttpDelete("delete-currency/{id:long}")]
    public async Task<ActionResult<ResponseMessage<bool>>> DeleteCurrencyAsync(long id, CancellationToken cancellationToken)
    {
        bool deleted = await currencyService.DeleteCurrencyAsync(id, cancellationToken);
        if (!deleted)
        {
            return await RejectedAsync(id, "This currency cannot be deleted because it is used on vouchers.", cancellationToken);
        }

        return Ok(new ResponseMessage<bool> { Result = true });
    }

    // The stored procedures only report failure, so check whether the row exists to tell 404 from 409.
    private async Task<ActionResult<ResponseMessage<bool>>> RejectedAsync(long id, string conflictMessage, CancellationToken cancellationToken)
    {
        Currency currency = await currencyService.GetCurrencyByIdAsync(id, cancellationToken);
        if (currency is null)
        {
            return NotFound(new ResponseMessage<bool> { ErrorMessage = "Currency not found." });
        }

        return Conflict(new ResponseMessage<bool> { ErrorMessage = conflictMessage });
    }

    private Currency MapCurrency(CurrencySaveRequest request) => new()
    {
        CompanyId = LoggedInUser.CompanyId,
        CurrencyCode = request.CurrencyCode.Trim(),
        CurrencyName = request.CurrencyName.Trim(),
        ExchangeRate = request.ExchangeRate,
        Remarks = request.Remarks?.Trim(),
    };
}