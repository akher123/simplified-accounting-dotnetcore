using EchoLogyxErp.Accounting.WebAPI.Models.Requests.MaterialReceives;

namespace EchoLogyxErp.Accounting.WebAPI.Controllers;

[Route(EchologyxRoutePrefix.MaterialReceives)]
public class MaterialReceivesController : BaseApiController<MaterialReceivesController>
{
    private readonly IMaterialReceiveService materialReceiveService;

    public MaterialReceivesController(IMaterialReceiveService materialReceiveService)
    {
        this.materialReceiveService = materialReceiveService;
    }

    [HttpGet("get-next-mrr-no")]
    public async Task<ActionResult<ResponseMessage<string>>> GetNextMRRNoAsync(CancellationToken cancellationToken)
    {
        string mrrNo = await materialReceiveService.GetNextMRRNoAsync(LoggedInUser.CompanyId, cancellationToken);
        return Ok(new ResponseMessage<string> { Result = mrrNo });
    }

    [HttpGet("search-material-receives")]
    public async Task<ActionResult<ResponseMessage<List<MaterialReceiveListItem>>>> SearchMaterialReceivesAsync([FromQuery] SearchMaterialReceivesRequest request,CancellationToken cancellationToken)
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

    [HttpGet("get-material-receive-by-id/{id:long}")]
    public async Task<ActionResult<ResponseMessage<MaterialReceive>>> GetMaterialReceiveAsync(long id, CancellationToken cancellationToken)
    {
        MaterialReceive receive = await materialReceiveService.GetMaterialReceiveAsync(id,LoggedInUser.CompanyId,cancellationToken);

        return Ok(new ResponseMessage<MaterialReceive> { Result = receive });
    }

    [HttpGet("get-mrr-details-by-id/{id:long}")]
    public async Task<ActionResult<ResponseMessage<List<MaterialReceiveDetailListItem>>>> GetMaterialReceiveDetailsAsync(long id,CancellationToken cancellationToken)
    {
        var details = await materialReceiveService.GetMaterialReceiveDetailsAsync(id, LoggedInUser.CompanyId, cancellationToken);

        return Ok(new ResponseMessage<List<MaterialReceiveDetailListItem>>{Result = details.ToList()});
    }

    [HttpGet("get-inventory-accounts")]
    public async Task<ActionResult<ResponseMessage<List<AccountListItem>>>> GetInventoryAccountsAsync(CancellationToken cancellationToken)
    {
        var accounts = await materialReceiveService.GetInventoryAccountsAsync(LoggedInUser.CompanyId, cancellationToken);

        return Ok(new ResponseMessage<List<AccountListItem>>{Result = accounts.ToList() });
    }

    [HttpGet("get-items")]
    public async Task<ActionResult<ResponseMessage<List<ItemListItem>>>> GetItemsAsync(CancellationToken cancellationToken)
    {
        var items = await materialReceiveService.GetItemsAsync(cancellationToken);
        return Ok(new ResponseMessage<List<ItemListItem>>{Result = items.ToList()});
    }

    [HttpGet("get-mrr-temp-lines")]
    public async Task<ActionResult<ResponseMessage<List<MaterialReceiveTempDetailListItem>>>> GetTempLinesAsync(CancellationToken cancellationToken)
    {
        var lines = await materialReceiveService.GetTempLinesAsync(LoggedInUser.CompanyId,LoggedInUser.UserId,cancellationToken);

        return Ok(new ResponseMessage<List<MaterialReceiveTempDetailListItem>>{Result = lines.ToList()});
    }

    [HttpGet("temp-line-total")]
    public async Task<ActionResult<ResponseMessage<decimal>>> GetTempLineTotalAsync(CancellationToken cancellationToken)
    {
        decimal total = await materialReceiveService.GetTempLineTotalAsync(LoggedInUser.CompanyId,LoggedInUser.UserId,cancellationToken);

        return Ok(new ResponseMessage<decimal> { Result = total });
    }

    [Authorize(Roles = RoleGroups.MaterialReceiveEditors)]
    [HttpPost("save-temp-lines")]
    public async Task<ActionResult<ResponseMessage<bool>>> SaveTempLineAsync([FromBody] SaveMaterialReceiveTempLineRequest request,CancellationToken cancellationToken)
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

    [Authorize(Roles = RoleGroups.MaterialReceiveEditors)]
    [HttpDelete("delete-mrr-temp-lines/{tempLineId:long}")]
    public async Task<ActionResult<ResponseMessage<bool>>> DeleteTempLineAsync(long tempLineId,CancellationToken cancellationToken)
    {
        bool deleted = await materialReceiveService.DeleteTempLineAsync(
            tempLineId,
            LoggedInUser.CompanyId,
            LoggedInUser.UserId,
            cancellationToken);

        return Ok(new ResponseMessage<bool> { Result = deleted });
    }

    [Authorize(Roles = RoleGroups.MaterialReceiveEditors)]
    [HttpPost("clear-mrr-temp-lines")]
    public async Task<ActionResult<ResponseMessage<bool>>> ClearTempLinesAsync(CancellationToken cancellationToken)
    {
        await materialReceiveService.ClearTempLinesAsync(LoggedInUser.CompanyId,LoggedInUser.UserId,cancellationToken);

        return Ok(new ResponseMessage<bool> { Result = true });
    }

    [Authorize(Roles = RoleGroups.MaterialReceiveEditors)]
    [HttpPost("begin-edit/{id:long}")]
    public async Task<ActionResult<ResponseMessage<bool>>> BeginEditMaterialReceiveAsync(long id, CancellationToken cancellationToken)
    {
        await materialReceiveService.BeginEditMaterialReceiveAsync( id,LoggedInUser.CompanyId,LoggedInUser.UserId,cancellationToken);

        return Ok(new ResponseMessage<bool> { Result = true });
    }

    [Authorize(Roles = RoleGroups.MaterialReceiveEditors)]
    [HttpPost("save-material-receive", Name = "MaterialReceives_Save")]
    public async Task<ActionResult<ResponseMessage<long>>> SaveMaterialReceiveAsync([FromBody] SaveMaterialReceiveRequest request,CancellationToken cancellationToken)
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
            BillNo = string.IsNullOrWhiteSpace(request.BillNo) ? null : request.BillNo.Trim(),
            BillDate = request.BillDate,
            AccountId = request.AccountId,
            Remarks = string.IsNullOrWhiteSpace(request.Remarks) ? null : request.Remarks.Trim(),
        };

        long savedId = await materialReceiveService.SaveMaterialReceiveAsync(materialReceive,LoggedInUser.UserId,cancellationToken);

        return Ok(new ResponseMessage<long> { Result = savedId });
    }

    [Authorize(Roles = RoleGroups.MaterialReceiveEditors)]
    [HttpDelete("delete-material-receive/{id:long}")]
    public async Task<ActionResult<ResponseMessage<bool>>> Delete(long id, CancellationToken cancellationToken)
    {
        await materialReceiveService.DeleteMaterialReceiveAsync(id, LoggedInUser.CompanyId, cancellationToken);
        return Ok(new ResponseMessage<bool> { Result = true });
    }
}