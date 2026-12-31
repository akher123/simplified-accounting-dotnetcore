using EchoLogyxErp.Accounting.Data.Entities;
using EchoLogyxErp.Accounting.Service.Services;
using EchoLogyxErp.Accounting.Shared;
using EchoLogyxErp.Accounting.Shared.Models;
using EchoLogyxErp.Accounting.WebAPI.Models.Requests.MasterData;
using Microsoft.AspNetCore.Mvc;

namespace EchoLogyxErp.Accounting.WebAPI.Controllers;

[ApiController]
[Route(EchologyxRoutePrefix.ChartOfAccounts)]
public class ChartOfAccountsController : BaseApiController<ChartOfAccountsController>
{
    private readonly IChartOfAccountService chartOfAccountService;

    public ChartOfAccountsController(IChartOfAccountService chartOfAccountService)
    {
        this.chartOfAccountService = chartOfAccountService;
    }

    [HttpGet("tree")]
    public async Task<ActionResult<ResponseMessage<IReadOnlyList<ChartOfAccountTreeNode>>>> GetTree(
        CancellationToken cancellationToken)
    {
        var tree = await chartOfAccountService.GetChartOfAccountAsync(LoggedInUser.CompanyId, cancellationToken);
        return Ok(new ResponseMessage<IReadOnlyList<ChartOfAccountTreeNode>>
        {
            Result = tree,
            Total = tree.Count,
        });
    }

    [HttpGet("gl-accounts")]
    public async Task<ActionResult<ResponseMessage<IReadOnlyList<AccountListItem>>>> GetGlAccounts(
        CancellationToken cancellationToken)
    {
        var accounts = await chartOfAccountService.GetGlAccountsAsync(LoggedInUser.CompanyId, cancellationToken);
        return Ok(new ResponseMessage<IReadOnlyList<AccountListItem>>
        {
            Result = accounts,
            Total = accounts.Count,
        });
    }

    [HttpGet("gl-accounts-by-main")]
    public async Task<ActionResult<ResponseMessage<IReadOnlyList<AccountListItem>>>> GetGlAccountsByMain(
        [FromQuery] GlAccountsQueryRequest request,
        CancellationToken cancellationToken)
    {
        var accounts = await chartOfAccountService.GetGlAccountsByAccountMainAsync(
            LoggedInUser.CompanyId,
            request.AccountMainId,
            request.SearchText,
            cancellationToken);

        return Ok(new ResponseMessage<IReadOnlyList<AccountListItem>>
        {
            Result = accounts,
            Total = accounts.Count,
        });
    }

    [HttpPost]
    public async Task<ActionResult<ResponseMessage<bool>>> Create(
        [FromBody] ChartOfAccountSaveRequest request,
        CancellationToken cancellationToken)
    {
        await chartOfAccountService.SaveChartOfAccountAsync(MapCommand(request), cancellationToken);
        return Ok(new ResponseMessage<bool> { Result = true });
    }

    [HttpPut]
    public async Task<ActionResult<ResponseMessage<bool>>> Update(
        [FromBody] ChartOfAccountSaveRequest request,
        CancellationToken cancellationToken)
    {
        await chartOfAccountService.UpdateChartOfAccountAsync(MapCommand(request), cancellationToken);
        return Ok(new ResponseMessage<bool> { Result = true });
    }

    [HttpDelete("{accountId:long}")]
    public async Task<ActionResult<ResponseMessage<bool>>> Delete(long accountId, CancellationToken cancellationToken)
    {
        await chartOfAccountService.DeleteGlAccountAsync(LoggedInUser.CompanyId, accountId, cancellationToken);
        return Ok(new ResponseMessage<bool> { Result = true });
    }

    private ChartOfAccountSaveCommand MapCommand(ChartOfAccountSaveRequest request) => new()
    {
        CompanyId = LoggedInUser.CompanyId,
        RecordId = request.RecordId,
        ControlCode = request.ControlCode,
        ChildControlCode = request.ChildControlCode,
        ParentCode = request.ParentCode,
        Code = request.Code,
        MapCode = request.MapCode,
        Name = request.Name.Trim(),
    };
}