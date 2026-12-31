using EchoLogyxErp.Accounting.WebAPI.Models.Requests.SupplierBills;

namespace EchoLogyxErp.Accounting.WebAPI.Controllers;

[ApiController]
[Route(EchologyxRoutePrefix.SupplierBills)]
public class SupplierBillsController : BaseApiController<SupplierBillsController>
{
    private readonly ISupplierBillService supplierBillService;

    public SupplierBillsController(ISupplierBillService supplierBillService)
    {
        this.supplierBillService = supplierBillService;
    }

    [HttpGet("get-next-bill-no")]
    public async Task<ActionResult<ResponseMessage<string>>> GetNextSupplierBillNoAsync(CancellationToken cancellationToken)
    {
        string billNo = await supplierBillService.GetNextSupplierBillNoAsync(LoggedInUser.CompanyId, cancellationToken);
        return Ok(new ResponseMessage<string> { Result = billNo });
    }

    [HttpGet("search-supplier-bills")]
    public async Task<ActionResult<ResponseMessage<List<SupplierBillListItem>>>> SearchSupplierBillsAsync([FromQuery] SearchSupplierBillsRequest request,CancellationToken cancellationToken)
    {
        var rows = await supplierBillService.SearchSupplierBillsAsync(
            LoggedInUser.CompanyId,
            request.SearchBillNo,
            request.SupplierId,
            request.Status,
            request.SearchBillDate,
            request.PageNumber,
            request.PageSize,
            cancellationToken);

        return Ok(new ResponseMessage<List<SupplierBillListItem>>{ Result = rows.ToList()});
    }

    [HttpGet("get-supplier-bill-by-id/{id:long}")]
    public async Task<ActionResult<ResponseMessage<SupplierBill>>> GetSupplierBillAsync(long id, CancellationToken cancellationToken)
    {
        SupplierBill bill = await supplierBillService.GetSupplierBillAsync(id, LoggedInUser.CompanyId, cancellationToken);
        return Ok(new ResponseMessage<SupplierBill> { Result = bill });
    }

    [HttpGet("get-supplier-bill-details-by-id/{id:long}")]
    public async Task<ActionResult<ResponseMessage<List<SupplierBillDetailListItem>>>> GetSupplierBillDetailsAsync(long id,CancellationToken cancellationToken)
    {
        var details = await supplierBillService.GetSupplierBillDetailsAsync(id, cancellationToken);
        return Ok(new ResponseMessage<List<SupplierBillDetailListItem>>{Result = details.ToList()});
    }

    [HttpGet("get-billable-material-receives")]
    public async Task<ActionResult<ResponseMessage<List<BillableMaterialReceiveListItem>>>> GetBillableMaterialReceivesAsync([FromQuery] BillableMaterialReceivesRequest request,CancellationToken cancellationToken)
    {
        var rows = await supplierBillService.GetBillableMaterialReceivesAsync(
            LoggedInUser.CompanyId,
            request.SupplierId,
            request.SupplierBillId,
            request.ReceiveDateFrom,
            request.ReceiveDateTo,
            cancellationToken);

        return Ok(new ResponseMessage<List<BillableMaterialReceiveListItem>>{Result = rows.ToList() });
    }

    [HttpGet("get-journal-preview/{id:long}")]
    public async Task<ActionResult<ResponseMessage<List<SupplierBillJournalPreviewLine>>>> GetJournalPreviewAsync(long id,CancellationToken cancellationToken)
    {
        var lines = await supplierBillService.GetJournalPreviewAsync(id, LoggedInUser.CompanyId, cancellationToken);

        return Ok(new ResponseMessage<List<SupplierBillJournalPreviewLine>>
        {
            Result = lines.ToList(),
        });
    }

    [HttpPost("save-draft-bill")]
    public async Task<ActionResult<ResponseMessage<long>>> SaveDraftAsync([FromBody] SaveSupplierBillDraftRequest request,CancellationToken cancellationToken)
    {
        long id = await supplierBillService.SaveDraftAsync(
            request.SupplierBillId,
            LoggedInUser.CompanyId,
            LoggedInUser.UserId,
            request.SupplierId,
            request.BillDate!.Value,
            request.Remarks ?? string.Empty,
            request.MaterialReceiveIds,
            cancellationToken);

        return Ok(new ResponseMessage<long> { Result = id });
    }

    [HttpPost("supplier-bill-submit/{id:long}")]
    public async Task<ActionResult<ResponseMessage<bool>>> SubmitAsync(long id, CancellationToken cancellationToken)
    {
        await supplierBillService.SubmitAsync(id, LoggedInUser.CompanyId, LoggedInUser.UserId, cancellationToken);
        return Ok(new ResponseMessage<bool> { Result = true });
    }

    [HttpPost("accept-supplier-bill/{id:long}")]
    public async Task<ActionResult<ResponseMessage<string>>> AcceptAsync(long id, CancellationToken cancellationToken)
    {
        string message = await supplierBillService.AcceptAsync(id,LoggedInUser.CompanyId,LoggedInUser.UserId,cancellationToken);

        return Ok(new ResponseMessage<string> { Result = message });
    }

    [HttpPost("reject-supplier-bill/{id:long}")]
    public async Task<ActionResult<ResponseMessage<bool>>> RejectAsync(long id,[FromBody] SupplierBillReasonRequest request,CancellationToken cancellationToken)
    {
        await supplierBillService.RejectAsync(
            id,
            LoggedInUser.CompanyId,
            LoggedInUser.UserId,
            request.Reason,
            cancellationToken);

        return Ok(new ResponseMessage<bool> { Result = true });
    }

    [HttpPost("return-for-correction-bill/{id:long}")]
    public async Task<ActionResult<ResponseMessage<bool>>> ReturnForCorrection(long id,[FromBody] SupplierBillReasonRequest request, CancellationToken cancellationToken)
    {
        await supplierBillService.ReturnForCorrectionAsync(
            id,
            LoggedInUser.CompanyId,
            LoggedInUser.UserId,
            request.Reason,
            cancellationToken);

        return Ok(new ResponseMessage<bool> { Result = true });
    }
}