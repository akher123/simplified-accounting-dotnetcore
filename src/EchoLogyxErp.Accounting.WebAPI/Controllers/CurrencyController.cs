namespace EchoLogyxErp.Accounting.WebAPI.Controllers;

[ApiController]
[Route(EchologyxRoutePrefix.Currencies)]
public class CurrencyController : BaseApiController<CurrencyController>
{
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
            return NotFound(new ResponseMessage<bool> { ErrorMessage = "Currency not found." });
        }

        return Ok(new ResponseMessage<bool> { Result = true });
    }

    [HttpDelete("delete-currency/{id:long}")]
    public async Task<ActionResult<ResponseMessage<bool>>> DeleteCurrencyAsync(long id, CancellationToken cancellationToken)
    {
        bool deleted = await currencyService.DeleteCurrencyAsync(id, cancellationToken);
        if (!deleted)
        {
            return NotFound(new ResponseMessage<bool> { ErrorMessage = "Currency not found." });
        }

        return Ok(new ResponseMessage<bool> { Result = true });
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