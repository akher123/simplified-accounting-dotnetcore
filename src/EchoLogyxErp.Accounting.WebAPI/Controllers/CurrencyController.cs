using EchoLogyxErp.Accounting.Data.Entities;
using EchoLogyxErp.Accounting.Service.Services;
using EchoLogyxErp.Accounting.Shared;
using EchoLogyxErp.Accounting.WebAPI.Models.Requests.MasterData;
using Microsoft.AspNetCore.Mvc;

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

    [HttpGet("list")]
    public async Task<ActionResult<ResponseMessage<List<Currency>>>> GetList(CancellationToken cancellationToken)
    {
        var currencies = await currencyService.GetCurrenciesAsync(LoggedInUser.CompanyId, cancellationToken);
        var list = currencies.ToList();
        return Ok(new ResponseMessage<List<Currency>>
        {
            Result = list,
            Total = list.Count,
        });
    }

    [HttpGet("{id:long}")]
    public async Task<ActionResult<ResponseMessage<Currency>>> GetById(long id, CancellationToken cancellationToken)
    {
        Currency currency = await currencyService.GetCurrencyByIdAsync(id, cancellationToken);
        return Ok(new ResponseMessage<Currency> { Result = currency });
    }

    [HttpPost]
    public async Task<ActionResult<ResponseMessage<long>>> Create(
        [FromBody] CurrencySaveRequest request,
        CancellationToken cancellationToken)
    {
        var currency = MapCurrency(request);
        long id = await currencyService.CreateCurrencyAsync(currency, cancellationToken);
        return Ok(new ResponseMessage<long> { Result = id });
    }

    [HttpPut("{id:long}")]
    public async Task<ActionResult<ResponseMessage<bool>>> Update(
        long id,
        [FromBody] CurrencySaveRequest request,
        CancellationToken cancellationToken)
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

    [HttpDelete("{id:long}")]
    public async Task<ActionResult<ResponseMessage<bool>>> Delete(long id, CancellationToken cancellationToken)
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