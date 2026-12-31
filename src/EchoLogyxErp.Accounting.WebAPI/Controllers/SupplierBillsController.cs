using EchoLogyxErp.Accounting.Data.Entities;
using EchoLogyxErp.Accounting.Service.Services;
using EchoLogyxErp.Accounting.Shared;
using EchoLogyxErp.Accounting.WebAPI.Models.Requests.SupplierBills;
using Microsoft.AspNetCore.Mvc;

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

    [HttpGet("next-bill-no")]
    public async Task<ActionResult<ResponseMessage<string>>> GetNextBillNo(CancellationToken cancellationToken)
    {
        string billNo = await supplierBillService.GetNextSupplierBillNoAsync(LoggedInUser.CompanyId, cancellationToken);
        return Ok(new ResponseMessage<string> { Result = billNo });
    }

    [HttpGet("search")]
    public async Task<ActionResult<ResponseMessage<List<SupplierBillListItem>>>> Search(
        [FromQuery] SearchSupplierBillsRequest request,
        CancellationToken cancellationToken)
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

        var list = rows.ToList();
        return Ok(new ResponseMessage<List<SupplierBillListItem>>
        {
            Result = list,
            Total = list.Count,
        });
    }

    [HttpGet("{id:long}")]
    public async Task<ActionResult<ResponseMessage<SupplierBill>>> GetById(long id, CancellationToken cancellationToken)
    {
        SupplierBill bill = await supplierBillService.GetSupplierBillAsync(id, LoggedInUser.CompanyId, cancellationToken);
        return Ok(new ResponseMessage<SupplierBill> { Result = bill });
    }

    [HttpGet("{id:long}/details")]
    public async Task<ActionResult<ResponseMessage<List<SupplierBillDetailListItem>>>> GetDetails(
        long id,
        CancellationToken cancellationToken)
    {
        var details = await supplierBillService.GetSupplierBillDetailsAsync(id, cancellationToken);
        var list = details.ToList();
        return Ok(new ResponseMessage<List<SupplierBillDetailListItem>>
        {
            Result = list,
            Total = list.Count,
        });
    }

    [HttpGet("billable-material-receives")]
    public async Task<ActionResult<ResponseMessage<List<BillableMaterialReceiveListItem>>>> GetBillableMaterialReceives(
        [FromQuery] BillableMaterialReceivesRequest request,
        CancellationToken cancellationToken)
    {
        var rows = await supplierBillService.GetBillableMaterialReceivesAsync(
            LoggedInUser.CompanyId,
            request.SupplierId,
            request.SupplierBillId,
            request.ReceiveDateFrom,
            request.ReceiveDateTo,
            cancellationToken);

        var list = rows.ToList();
        return Ok(new ResponseMessage<List<BillableMaterialReceiveListItem>>
        {
            Result = list,
            Total = list.Count,
        });
    }

    [HttpGet("{id:long}/journal-preview")]
    public async Task<ActionResult<ResponseMessage<List<SupplierBillJournalPreviewLine>>>> GetJournalPreview(
        long id,
        CancellationToken cancellationToken)
    {
        var lines = await supplierBillService.GetJournalPreviewAsync(id, LoggedInUser.CompanyId, cancellationToken);
        var list = lines.ToList();
        return Ok(new ResponseMessage<List<SupplierBillJournalPreviewLine>>
        {
            Result = list,
            Total = list.Count,
        });
    }

    [HttpPost("save-draft")]
    public async Task<ActionResult<ResponseMessage<long>>> SaveDraft(
        [FromBody] SaveSupplierBillDraftRequest request,
        CancellationToken cancellationToken)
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

    [HttpPost("{id:long}/submit")]
    public async Task<ActionResult<ResponseMessage<bool>>> Submit(long id, CancellationToken cancellationToken)
    {
        await supplierBillService.SubmitAsync(id, LoggedInUser.CompanyId, LoggedInUser.UserId, cancellationToken);
        return Ok(new ResponseMessage<bool> { Result = true });
    }

    [HttpPost("{id:long}/accept")]
    public async Task<ActionResult<ResponseMessage<string>>> Accept(long id, CancellationToken cancellationToken)
    {
        string message = await supplierBillService.AcceptAsync(
            id,
            LoggedInUser.CompanyId,
            LoggedInUser.UserId,
            cancellationToken);

        return Ok(new ResponseMessage<string> { Result = message });
    }

    [HttpPost("{id:long}/reject")]
    public async Task<ActionResult<ResponseMessage<bool>>> Reject(
        long id,
        [FromBody] SupplierBillReasonRequest request,
        CancellationToken cancellationToken)
    {
        await supplierBillService.RejectAsync(
            id,
            LoggedInUser.CompanyId,
            LoggedInUser.UserId,
            request.Reason,
            cancellationToken);

        return Ok(new ResponseMessage<bool> { Result = true });
    }

    [HttpPost("{id:long}/return-for-correction")]
    public async Task<ActionResult<ResponseMessage<bool>>> ReturnForCorrection(
        long id,
        [FromBody] SupplierBillReasonRequest request,
        CancellationToken cancellationToken)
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