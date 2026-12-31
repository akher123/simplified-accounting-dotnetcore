using EchoLogyxErp.Accounting.Data.Entities;
using EchoLogyxErp.Accounting.Service.Services;
using EchoLogyxErp.Accounting.Shared;
using EchoLogyxErp.Accounting.Shared.Models;
using EchoLogyxErp.Accounting.WebAPI.Models.Requests.Vouchers;
using Microsoft.AspNetCore.Mvc;

namespace EchoLogyxErp.Accounting.WebAPI.Controllers;

[ApiController]
[Route(EchologyxRoutePrefix.Vouchers)]
public class VouchersController : BaseApiController<VouchersController>
{
    private readonly IVoucherPostingService voucherPostingService;

    public VouchersController(IVoucherPostingService voucherPostingService)
    {
        this.voucherPostingService = voucherPostingService;
    }

    [HttpGet("next-post-no")]
    public async Task<ActionResult<ResponseMessage<string>>> GetNextPostNo(CancellationToken cancellationToken)
    {
        string postNo = await voucherPostingService.GetNextPostNoAsync(LoggedInUser.CompanyId, cancellationToken);
        return Ok(new ResponseMessage<string> { Result = postNo });
    }

    [HttpGet("search")]
    public async Task<ActionResult<ResponseMessage<List<VoucherListItem>>>> Search(
        [FromQuery] SearchVouchersRequest request,
        CancellationToken cancellationToken)
    {
        var rows = await voucherPostingService.SearchVouchersAsync(
            LoggedInUser.CompanyId,
            request.SearchPostNo,
            request.SearchVoucherNo,
            request.SearchDate,
            request.VoucherStatus,
            request.PageNumber,
            request.PageSize,
            cancellationToken);

        var list = rows.ToList();
        int total = list.FirstOrDefault()?.TotalRecords ?? list.Count;
        return Ok(new ResponseMessage<List<VoucherListItem>>
        {
            Result = list,
            Total = total,
        });
    }

    [HttpGet("{id:long}")]
    public async Task<ActionResult<ResponseMessage<Voucher>>> GetById(long id, CancellationToken cancellationToken)
    {
        Voucher voucher = await voucherPostingService.GetVoucherAsync(id, cancellationToken);
        return Ok(new ResponseMessage<Voucher> { Result = voucher });
    }

    [HttpGet("{id:long}/lines")]
    public async Task<ActionResult<ResponseMessage<List<VoucherLineListItem>>>> GetLines(
        long id,
        CancellationToken cancellationToken)
    {
        var lines = await voucherPostingService.GetVoucherLinesAsync(id, cancellationToken);
        var list = lines.ToList();
        return Ok(new ResponseMessage<List<VoucherLineListItem>>
        {
            Result = list,
            Total = list.Count,
        });
    }

    [HttpGet("temp-lines")]
    public async Task<ActionResult<ResponseMessage<List<VoucherTempLineListItem>>>> GetTempLines(
        CancellationToken cancellationToken)
    {
        var lines = await voucherPostingService.GetTempLinesAsync(
            LoggedInUser.CompanyId,
            LoggedInUser.UserId,
            cancellationToken);

        var list = lines.ToList();
        return Ok(new ResponseMessage<List<VoucherTempLineListItem>>
        {
            Result = list,
            Total = list.Count,
        });
    }

    [HttpGet("temp-balance")]
    public async Task<ActionResult<ResponseMessage<VoucherTempBalance>>> GetTempBalance(
        CancellationToken cancellationToken)
    {
        VoucherTempBalance balance = await voucherPostingService.GetTempBalanceAsync(
            LoggedInUser.CompanyId,
            LoggedInUser.UserId,
            cancellationToken);

        return Ok(new ResponseMessage<VoucherTempBalance> { Result = balance });
    }

    [HttpGet("pending-bills")]
    public async Task<ActionResult<ResponseMessage<List<PendingBillListItem>>>> GetPendingBills(
        [FromQuery] PendingBillsRequest request,
        CancellationToken cancellationToken)
    {
        var rows = await voucherPostingService.GetPendingBillsAsync(
            LoggedInUser.CompanyId,
            request.AccountId,
            request.FromDate,
            request.ToDate,
            cancellationToken);

        var list = rows.ToList();
        return Ok(new ResponseMessage<List<PendingBillListItem>>
        {
            Result = list,
            Total = list.Count,
        });
    }

    [HttpPost("temp-lines")]
    public async Task<ActionResult<ResponseMessage<long>>> SaveTempLine(
        [FromBody] SaveVoucherTempLineRequest request,
        CancellationToken cancellationToken)
    {
        var line = new VoucherTempLine
        {
            VoucherTempLineId = request.VoucherTempLineId,
            CompanyId = LoggedInUser.CompanyId,
            UserId = LoggedInUser.UserId,
            VoucherTypeId = request.VoucherTypeId,
            AccountId = request.AccountId,
            CostCenterId = request.CostCenterId,
            CurrencyId = request.CurrencyId,
            DebitAmount = request.DebitAmount,
            CreditAmount = request.CreditAmount,
            Description = request.Description,
            ExchangeRate = request.ExchangeRate,
            BillNo = request.BillNo,
            BillReferenceNo = request.BillReferenceNo,
            BillDetailNo = request.BillDetailNo,
            BillKey = request.BillKey,
        };

        long lineId = await voucherPostingService.SaveTempLineAsync(
            line,
            request.VoucherTypeCode,
            cancellationToken);

        return Ok(new ResponseMessage<long> { Result = lineId });
    }

    [HttpDelete("temp-lines/{tempLineId:long}")]
    public async Task<ActionResult<ResponseMessage<bool>>> DeleteTempLine(
        long tempLineId,
        CancellationToken cancellationToken)
    {
        bool deleted = await voucherPostingService.DeleteTempLineAsync(
            tempLineId,
            LoggedInUser.CompanyId,
            LoggedInUser.UserId,
            cancellationToken);

        return Ok(new ResponseMessage<bool> { Result = deleted });
    }

    [HttpPost("clear-temp-lines")]
    public async Task<ActionResult<ResponseMessage<bool>>> ClearTempLines(CancellationToken cancellationToken)
    {
        await voucherPostingService.ClearTempLinesAsync(
            LoggedInUser.CompanyId,
            LoggedInUser.UserId,
            cancellationToken);

        return Ok(new ResponseMessage<bool> { Result = true });
    }

    [HttpPost("{id:long}/begin-edit")]
    public async Task<ActionResult<ResponseMessage<bool>>> BeginEdit(long id, CancellationToken cancellationToken)
    {
        await voucherPostingService.BeginEditVoucherAsync(
            id,
            LoggedInUser.CompanyId,
            LoggedInUser.UserId,
            cancellationToken);

        return Ok(new ResponseMessage<bool> { Result = true });
    }

    [HttpPost("save")]
    public async Task<ActionResult<ResponseMessage<long>>> Save(
        [FromBody] SaveVoucherRequest request,
        CancellationToken cancellationToken)
    {
        var voucher = new Voucher
        {
            VoucherId = request.VoucherId,
            CompanyId = LoggedInUser.CompanyId,
            VoucherTypeId = request.VoucherTypeId,
            PaymentModeId = request.PaymentModeId,
            PostNo = request.PostNo.Trim(),
            PostDate = request.PostDate!.Value,
            VoucherNo = request.VoucherNo.Trim(),
            Description = request.Description?.Trim(),
            ReferenceNo = request.ReferenceNo?.Trim(),
            DinNo = request.DinNo?.Trim(),
            ChequeNo = request.ChequeNo?.Trim(),
            ChequeDate = request.ChequeDate,
            PayType = string.IsNullOrWhiteSpace(request.PayType) ? null : request.PayType.Trim(),
            AccountName = string.IsNullOrWhiteSpace(request.AccountName) ? null : request.AccountName.Trim(),
            VoucherStatus = request.VoucherStatus,
        };

        long savedId = await voucherPostingService.SaveVoucherAsync(voucher, LoggedInUser.UserId, cancellationToken);
        return Ok(new ResponseMessage<long> { Result = savedId });
    }

    [HttpPost("{id:long}/approve")]
    public async Task<ActionResult<ResponseMessage<bool>>> Approve(long id, CancellationToken cancellationToken)
    {
        await voucherPostingService.ApproveVoucherAsync(
            id,
            LoggedInUser.CompanyId,
            LoggedInUser.UserId,
            cancellationToken);

        return Ok(new ResponseMessage<bool> { Result = true });
    }

    [HttpPost("{id:long}/reject")]
    public async Task<ActionResult<ResponseMessage<bool>>> Reject(
        long id,
        [FromBody] RejectVoucherRequest request,
        CancellationToken cancellationToken)
    {
        await voucherPostingService.RejectVoucherAsync(
            id,
            LoggedInUser.CompanyId,
            LoggedInUser.UserId,
            request.RejectionReason,
            cancellationToken);

        return Ok(new ResponseMessage<bool> { Result = true });
    }

    [HttpDelete("{id:long}")]
    public async Task<ActionResult<ResponseMessage<bool>>> Delete(long id, CancellationToken cancellationToken)
    {
        bool deleted = await voucherPostingService.DeleteVoucherAsync(id, LoggedInUser.CompanyId, cancellationToken);
        return Ok(new ResponseMessage<bool> { Result = deleted });
    }
}