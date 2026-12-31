using EchoLogyxErp.Accounting.Data.Entities;
using EchoLogyxErp.Accounting.Service.Services;
using EchoLogyxErp.Accounting.Shared;
using EchoLogyxErp.Accounting.WebAPI.Models.Requests.MaterialReceives;
using Microsoft.AspNetCore.Mvc;

namespace EchoLogyxErp.Accounting.WebAPI.Controllers;

[ApiController]
[Route(EchologyxRoutePrefix.MaterialReceives)]
public class MaterialReceivesController : BaseApiController<MaterialReceivesController>
{
    private readonly IMaterialReceiveService materialReceiveService;

    public MaterialReceivesController(IMaterialReceiveService materialReceiveService)
    {
        this.materialReceiveService = materialReceiveService;
    }

    [HttpGet("next-mrr-no")]
    public async Task<ActionResult<ResponseMessage<string>>> GetNextMrrNo(CancellationToken cancellationToken)
    {
        string mrrNo = await materialReceiveService.GetNextMRRNoAsync(LoggedInUser.CompanyId, cancellationToken);
        return Ok(new ResponseMessage<string> { Result = mrrNo });
    }

    [HttpGet("search")]
    public async Task<ActionResult<ResponseMessage<List<MaterialReceiveListItem>>>> Search(
        [FromQuery] SearchMaterialReceivesRequest request,
        CancellationToken cancellationToken)
    {
        var rows = await materialReceiveService.SearchMaterialReceivesAsync(
            LoggedInUser.CompanyId,
            request.SearchMrrNo,
            request.SearchReceiveNo,
            request.SearchReceiveDate,
            request.SearchPoNo,
            request.SupplierId,
            request.PageNumber,
            request.PageSize,
            cancellationToken);

        var list = rows.ToList();
        return Ok(new ResponseMessage<List<MaterialReceiveListItem>>
        {
            Result = list,
            Total = list.Count,
        });
    }

    [HttpGet("{id:long}")]
    public async Task<ActionResult<ResponseMessage<MaterialReceive>>> GetById(long id, CancellationToken cancellationToken)
    {
        MaterialReceive receive = await materialReceiveService.GetMaterialReceiveAsync(
            id,
            LoggedInUser.CompanyId,
            cancellationToken);

        return Ok(new ResponseMessage<MaterialReceive> { Result = receive });
    }

    [HttpGet("{id:long}/details")]
    public async Task<ActionResult<ResponseMessage<List<MaterialReceiveDetailListItem>>>> GetDetails(
        long id,
        CancellationToken cancellationToken)
    {
        var details = await materialReceiveService.GetMaterialReceiveDetailsAsync(id, cancellationToken);
        var list = details.ToList();
        return Ok(new ResponseMessage<List<MaterialReceiveDetailListItem>>
        {
            Result = list,
            Total = list.Count,
        });
    }

    [HttpGet("inventory-accounts")]
    public async Task<ActionResult<ResponseMessage<List<AccountListItem>>>> GetInventoryAccounts(
        CancellationToken cancellationToken)
    {
        var accounts = await materialReceiveService.GetInventoryAccountsAsync(LoggedInUser.CompanyId, cancellationToken);
        var list = accounts.ToList();
        return Ok(new ResponseMessage<List<AccountListItem>>
        {
            Result = list,
            Total = list.Count,
        });
    }

    [HttpGet("items")]
    public async Task<ActionResult<ResponseMessage<List<ItemListItem>>>> GetItems(CancellationToken cancellationToken)
    {
        var items = await materialReceiveService.GetItemsAsync(cancellationToken);
        var list = items.ToList();
        return Ok(new ResponseMessage<List<ItemListItem>>
        {
            Result = list,
            Total = list.Count,
        });
    }

    [HttpGet("temp-lines")]
    public async Task<ActionResult<ResponseMessage<List<MaterialReceiveTempDetailListItem>>>> GetTempLines(
        CancellationToken cancellationToken)
    {
        var lines = await materialReceiveService.GetTempLinesAsync(
            LoggedInUser.CompanyId,
            LoggedInUser.UserId,
            cancellationToken);

        var list = lines.ToList();
        return Ok(new ResponseMessage<List<MaterialReceiveTempDetailListItem>>
        {
            Result = list,
            Total = list.Count,
        });
    }

    [HttpGet("temp-line-total")]
    public async Task<ActionResult<ResponseMessage<decimal>>> GetTempLineTotal(CancellationToken cancellationToken)
    {
        decimal total = await materialReceiveService.GetTempLineTotalAsync(
            LoggedInUser.CompanyId,
            LoggedInUser.UserId,
            cancellationToken);

        return Ok(new ResponseMessage<decimal> { Result = total });
    }

    [HttpPost("temp-lines")]
    public async Task<ActionResult<ResponseMessage<bool>>> SaveTempLine(
        [FromBody] SaveMaterialReceiveTempLineRequest request,
        CancellationToken cancellationToken)
    {
        var line = new MaterialReceiveTempDetail
        {
            MaterialReceiveTempDetailId = request.MaterialReceiveTempDetailId,
            CompanyId = LoggedInUser.CompanyId,
            UserId = LoggedInUser.UserId,
            ItemId = request.ItemId,
            Quantity = request.Quantity,
            Rate = request.Rate,
        };

        await materialReceiveService.SaveTempLineAsync(line, cancellationToken);
        return Ok(new ResponseMessage<bool> { Result = true });
    }

    [HttpDelete("temp-lines/{tempLineId:long}")]
    public async Task<ActionResult<ResponseMessage<bool>>> DeleteTempLine(
        long tempLineId,
        CancellationToken cancellationToken)
    {
        bool deleted = await materialReceiveService.DeleteTempLineAsync(
            tempLineId,
            LoggedInUser.CompanyId,
            LoggedInUser.UserId,
            cancellationToken);

        return Ok(new ResponseMessage<bool> { Result = deleted });
    }

    [HttpPost("clear-temp-lines")]
    public async Task<ActionResult<ResponseMessage<bool>>> ClearTempLines(CancellationToken cancellationToken)
    {
        await materialReceiveService.ClearTempLinesAsync(
            LoggedInUser.CompanyId,
            LoggedInUser.UserId,
            cancellationToken);

        return Ok(new ResponseMessage<bool> { Result = true });
    }

    [HttpPost("{id:long}/begin-edit")]
    public async Task<ActionResult<ResponseMessage<bool>>> BeginEdit(long id, CancellationToken cancellationToken)
    {
        await materialReceiveService.BeginEditMaterialReceiveAsync(
            id,
            LoggedInUser.CompanyId,
            LoggedInUser.UserId,
            cancellationToken);

        return Ok(new ResponseMessage<bool> { Result = true });
    }

    [HttpPost("save")]
    public async Task<ActionResult<ResponseMessage<long>>> Save(
        [FromBody] SaveMaterialReceiveRequest request,
        CancellationToken cancellationToken)
    {
        var materialReceive = new MaterialReceive
        {
            MaterialReceiveId = request.MaterialReceiveId,
            MRRNo = request.MRRNo.Trim(),
            PoNo = request.PoNo?.Trim(),
            CompanyId = LoggedInUser.CompanyId,
            SupplierId = request.SupplierId,
            ReceiveNo = request.ReceiveNo.Trim(),
            ReceiveDate = request.ReceiveDate!.Value,
            BillNo = request.BillNo?.Trim(),
            BillDate = request.BillDate,
            AccountId = request.AccountId,
            Remarks = request.Remarks?.Trim(),
        };

        long savedId = await materialReceiveService.SaveMaterialReceiveAsync(
            materialReceive,
            LoggedInUser.UserId,
            cancellationToken);

        return Ok(new ResponseMessage<long> { Result = savedId });
    }

    [HttpDelete("{id:long}")]
    public async Task<ActionResult<ResponseMessage<bool>>> Delete(long id, CancellationToken cancellationToken)
    {
        await materialReceiveService.DeleteMaterialReceiveAsync(id, LoggedInUser.CompanyId, cancellationToken);
        return Ok(new ResponseMessage<bool> { Result = true });
    }
}