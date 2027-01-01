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
        Currency currency = await FindCompanyCurrencyAsync(id, cancellationToken);
        return Ok(new ResponseMessage<Currency> { Result = currency });
    }

    [Authorize(Roles = RoleGroups.Administrators)]
    [HttpPost("create-currency")]
    public async Task<ActionResult<ResponseMessage<long>>> CreateCurrencyAsync([FromBody] CurrencySaveRequest request,CancellationToken cancellationToken)
    {
        var currency = MapCurrency(request);
        long id = await currencyService.CreateCurrencyAsync(currency, cancellationToken);

        if (id <= 0)
        {
            return Conflict(new ResponseMessage<long> { ErrorMessage = DuplicateCodeMessage });
        }

        return Ok(new ResponseMessage<long> { Result = id });
    }

    [Authorize(Roles = RoleGroups.Administrators)]
    [HttpPut("update-currency/{id:long}")]
    public async Task<ActionResult<ResponseMessage<bool>>> UpdateCurrencyAsync(long id,[FromBody] CurrencySaveRequest request,CancellationToken cancellationToken)
    {
        if (await FindCompanyCurrencyAsync(id, cancellationToken) is null)
        {
            return CurrencyNotFound();
        }

        var currency = MapCurrency(request);
        currency.CurrencyId = id;

        bool updated = await currencyService.UpdateCurrencyAsync(currency, cancellationToken);
        if (!updated)
        {
            return Conflict(new ResponseMessage<bool> { ErrorMessage = DuplicateCodeMessage });
        }

        return Ok(new ResponseMessage<bool> { Result = true });
    }

    [Authorize(Roles = RoleGroups.Administrators)]
    [HttpDelete("delete-currency/{id:long}")]
    public async Task<ActionResult<ResponseMessage<bool>>> DeleteCurrencyAsync(long id, CancellationToken cancellationToken)
    {
        if (await FindCompanyCurrencyAsync(id, cancellationToken) is null)
        {
            return CurrencyNotFound();
        }

        bool deleted = await currencyService.DeleteCurrencyAsync(id, cancellationToken);
        if (!deleted)
        {
            return Conflict(new ResponseMessage<bool> { ErrorMessage = "This currency cannot be deleted because it is used on vouchers." });
        }

        return Ok(new ResponseMessage<bool> { Result = true });
    }

    // The by-id, update and delete procedures do not filter by company, so it is checked here.
    private async Task<Currency> FindCompanyCurrencyAsync(long id, CancellationToken cancellationToken)
    {
        Currency currency = await currencyService.GetCurrencyByIdAsync(id, cancellationToken);
        return currency?.CompanyId == LoggedInUser.CompanyId ? currency : null;
    }

    private NotFoundObjectResult CurrencyNotFound() =>
        NotFound(new ResponseMessage<bool> { ErrorMessage = "Currency not found." });

    private Currency MapCurrency(CurrencySaveRequest request) => new()
    {
        CompanyId = LoggedInUser.CompanyId,
        CurrencyCode = request.CurrencyCode.Trim(),
        CurrencyName = request.CurrencyName.Trim(),
        ExchangeRate = request.ExchangeRate,
        Remarks = request.Remarks?.Trim(),
    };
}