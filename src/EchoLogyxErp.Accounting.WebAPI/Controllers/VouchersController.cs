
namespace EchoLogyxErp.Accounting.WebAPI.Controllers;

[Route(EchologyxRoutePrefix.Vouchers)]
public class VouchersController : BaseApiController<VouchersController>
{
    private readonly IVoucherPostingService voucherPostingService;

    public VouchersController(IVoucherPostingService voucherPostingService)
    {
        this.voucherPostingService = voucherPostingService;
    }

    private bool CanPayBills => RoleGroups.BillPayers.Split(',').Any(User.IsInRole);

    [HttpGet("next-voucher-no")]
    public async Task<ActionResult<ResponseMessage<string>>> GetNextPostNoAsync(CancellationToken cancellationToken)
    {
        string postNo = await voucherPostingService.GetNextPostNoAsync(LoggedInUser.CompanyId, cancellationToken);
        return Ok(new ResponseMessage<string> { Result = postNo });
    }

    [HttpGet("search-vouchers")]
    public async Task<ActionResult<ResponseMessage<List<VoucherListItem>>>> SearchVouchersAsync([FromQuery] SearchVouchersRequest request,CancellationToken cancellationToken)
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

    [HttpGet("get-voucher-by-id/{id:long}")]
    public async Task<ActionResult<ResponseMessage<Voucher>>> GetVoucherAsync(long id, CancellationToken cancellationToken)
    {
        Voucher voucher = await GetCompanyVoucherAsync(id, cancellationToken);
        return Ok(new ResponseMessage<Voucher> { Result = voucher });
    }

    [HttpGet("get-voucher-lines/{id:long}")]
    public async Task<ActionResult<ResponseMessage<List<VoucherLineListItem>>>> GetVoucherLinesAsync(long id,CancellationToken cancellationToken)
    {
        var lines = await GetCompanyVoucherAsync(id, cancellationToken) == null
            ? []
            : await voucherPostingService.GetVoucherLinesAsync(id, cancellationToken);
        return Ok(new ResponseMessage<List<VoucherLineListItem>>
        {
            Result = lines.ToList()
        });
    }

    [HttpGet("temp-lines")]
    public async Task<ActionResult<ResponseMessage<List<VoucherTempLineListItem>>>> GetTempLinesAsync(CancellationToken cancellationToken)
    {
        var lines = await voucherPostingService.GetTempLinesAsync(
            LoggedInUser.CompanyId,
            LoggedInUser.UserId,
            cancellationToken);

        var list = lines.ToList();
        return Ok(new ResponseMessage<List<VoucherTempLineListItem>>
        {
            Result = list,
        });
    }

    [HttpGet("get-voucher-temp-balance")]
    public async Task<ActionResult<ResponseMessage<VoucherTempBalance>>> GetTempBalanceAsync(CancellationToken cancellationToken)
    {
        VoucherTempBalance balance = await voucherPostingService.GetTempBalanceAsync(
            LoggedInUser.CompanyId,
            LoggedInUser.UserId,
            cancellationToken);

        return Ok(new ResponseMessage<VoucherTempBalance> { Result = balance });
    }

    [Authorize(Roles = RoleGroups.BillPayers)]
    [HttpGet("get-pending-bills")]
    public async Task<ActionResult<ResponseMessage<List<PendingBillListItem>>>> GetPendingBillsAsync([FromQuery] PendingBillsRequest request,CancellationToken cancellationToken)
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

    [Authorize(Roles = RoleGroups.VoucherEditors)]
    [HttpPost("save-temp-voucher-lines")]
    public async Task<ActionResult<ResponseMessage<long>>> SaveTempLine([FromBody] SaveVoucherTempLineRequest request,CancellationToken cancellationToken)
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

        long lineId = await voucherPostingService.SaveTempLineAsync(line, CanPayBills, cancellationToken);

        return Ok(new ResponseMessage<long> { Result = lineId });
    }

    [Authorize(Roles = RoleGroups.VoucherEditors)]
    [HttpDelete("delete-voucher-temp-lines/{tempLineId:long}")]
    public async Task<ActionResult<ResponseMessage<bool>>> DeleteTempLineAsync(long tempLineId,CancellationToken cancellationToken)
    {
        bool deleted = await voucherPostingService.DeleteTempLineAsync(tempLineId,LoggedInUser.CompanyId,LoggedInUser.UserId,cancellationToken);

        return Ok(new ResponseMessage<bool> { Result = deleted });
    }

    [Authorize(Roles = RoleGroups.VoucherEditors)]
    [HttpPost("clear-temp-lines")]
    public async Task<ActionResult<ResponseMessage<bool>>> ClearTempLinesAsync(CancellationToken cancellationToken)
    {
        await voucherPostingService.ClearTempLinesAsync(LoggedInUser.CompanyId,LoggedInUser.UserId,cancellationToken);

        return Ok(new ResponseMessage<bool> { Result = true });
    }

    [Authorize(Roles = RoleGroups.VoucherEditors)]
    [HttpPost("begin-edit-voucher/{id:long}")]
    public async Task<ActionResult<ResponseMessage<bool>>> BeginEditVoucherAsync(long id, CancellationToken cancellationToken)
    {
        await voucherPostingService.BeginEditVoucherAsync(
            id,
            LoggedInUser.CompanyId,
            LoggedInUser.UserId,
            CanPayBills,
            cancellationToken);

        return Ok(new ResponseMessage<bool> { Result = true });
    }

    [Authorize(Roles = RoleGroups.VoucherEditors)]
    [HttpPost("save-voucher")]
    public async Task<ActionResult<ResponseMessage<long>>> Save([FromBody] SaveVoucherRequest request,CancellationToken cancellationToken)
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

        long savedId = await voucherPostingService.SaveVoucherAsync(voucher, LoggedInUser.UserId, CanPayBills, cancellationToken);
        return Ok(new ResponseMessage<long> { Result = savedId });
    }

    [Authorize(Roles = RoleGroups.VoucherApprovers)]
    [HttpPost("approve-voucher/{id:long}")]
    public async Task<ActionResult<ResponseMessage<bool>>> ApproveVoucherAsync(long id, CancellationToken cancellationToken)
    {
        await voucherPostingService.ApproveVoucherAsync(id,
            LoggedInUser.CompanyId,
            LoggedInUser.UserId,
            cancellationToken);

        return Ok(new ResponseMessage<bool> { Result = true });
    }

    [Authorize(Roles = RoleGroups.VoucherApprovers)]
    [HttpPost("reject-voucher/{id:long}")]
    public async Task<ActionResult<ResponseMessage<bool>>> Reject(long id,[FromBody] RejectVoucherRequest request,CancellationToken cancellationToken)
    {
        await voucherPostingService.RejectVoucherAsync(
            id,
            LoggedInUser.CompanyId,
            LoggedInUser.UserId,
            request.RejectionReason,
            cancellationToken);

        return Ok(new ResponseMessage<bool> { Result = true });
    }

    [Authorize(Roles = RoleGroups.VoucherEditors)]
    [HttpDelete("delete-voucher/{id:long}")]
    public async Task<ActionResult<ResponseMessage<bool>>> Delete(long id, CancellationToken cancellationToken)
    {
        bool deleted = await voucherPostingService.DeleteVoucherAsync(id, LoggedInUser.CompanyId, CanPayBills, cancellationToken);
        return Ok(new ResponseMessage<bool> { Result = deleted });
    }

    /// <summary>The voucher, or null when there is none in the signed-in user's company.</summary>
    private async Task<Voucher> GetCompanyVoucherAsync(long id, CancellationToken cancellationToken)
    {
        Voucher voucher = await voucherPostingService.GetVoucherAsync(id, cancellationToken);
        return voucher?.CompanyId == LoggedInUser.CompanyId ? voucher : null!;
    }
}