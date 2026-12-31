using EchoLogyxErp.Accounting.Service.Services;
using EchoLogyxErp.Accounting.Shared;
using EchoLogyxErp.Accounting.WebAPI.Models.Requests.Common;
using EchoLogyxErp.Accounting.WebAPI.Models.Requests.Reports;
using EchoLogyxErp.Accounting.WebAPI.Reporting;
using Microsoft.AspNetCore.Mvc;

namespace EchoLogyxErp.Accounting.WebAPI.Controllers;

[ApiController]
[Route(EchologyxRoutePrefix.Reports)]
public class ReportsController : BaseApiController<ReportsController>
{
    private readonly IReportService reportService;
    private readonly ITrialBalanceReportService trialBalanceReportService;
    private readonly IRdlcReportRenderer rdlcReportRenderer;

    public ReportsController(
        IReportService reportService,
        ITrialBalanceReportService trialBalanceReportService,
        IRdlcReportRenderer rdlcReportRenderer)
    {
        this.reportService = reportService;
        this.trialBalanceReportService = trialBalanceReportService;
        this.rdlcReportRenderer = rdlcReportRenderer;
    }

    [HttpGet("trial-balance")]
    public async Task<IActionResult> GetTrialBalance(
        [FromQuery] DateRangeReportRequest request,
        [FromQuery] ReportExportQuery export,
        CancellationToken cancellationToken)
    {
        var rows = await trialBalanceReportService.GetTrialBalanceReportAsync(
            LoggedInUser.CompanyId,
            LoggedInUser.UserId,
            request.FromDate!.Value,
            request.ToDate!.Value,
            cancellationToken);

        string fileStem = $"TrialBalance_{request.FromDate:yyyy-MM-dd}_{request.ToDate:yyyy-MM-dd}";
        return await RenderFileAsync(ReportCatalog.TrialBalance, rows, export, fileStem, cancellationToken);
    }

    [HttpGet("general-ledger")]
    public async Task<IActionResult> GetGeneralLedger(
        [FromQuery] GeneralLedgerReportRequest request,
        [FromQuery] ReportExportQuery export,
        CancellationToken cancellationToken)
    {
        var rows = await reportService.GetGeneralLedgerReportAsync(
            LoggedInUser.CompanyId,
            LoggedInUser.UserId,
            request.AccountId,
            request.FromDate!.Value,
            request.ToDate!.Value,
            cancellationToken);

        string fileStem = $"GeneralLedger_{request.AccountId}_{request.FromDate:yyyy-MM-dd}_{request.ToDate:yyyy-MM-dd}";
        return await RenderFileAsync(ReportCatalog.GeneralLedger, rows, export, fileStem, cancellationToken);
    }

    [HttpGet("supplier-ledger")]
    public async Task<IActionResult> GetSupplierLedger(
        [FromQuery] GeneralLedgerReportRequest request,
        [FromQuery] ReportExportQuery export,
        CancellationToken cancellationToken)
    {
        var rows = await reportService.GetSupplierLedgerReportAsync(
            LoggedInUser.CompanyId,
            LoggedInUser.UserId,
            request.AccountId,
            request.FromDate!.Value,
            request.ToDate!.Value,
            cancellationToken);

        string fileStem = $"SupplierLedger_{request.AccountId}_{request.FromDate:yyyy-MM-dd}_{request.ToDate:yyyy-MM-dd}";
        return await RenderFileAsync(ReportCatalog.SupplierLedger, rows, export, fileStem, cancellationToken);
    }

    [HttpGet("payment-register")]
    public async Task<IActionResult> GetPaymentRegister(
        [FromQuery] PaymentRegisterReportRequest request,
        [FromQuery] ReportExportQuery export,
        CancellationToken cancellationToken)
    {
        var rows = await reportService.GetPaymentRegisterReportAsync(
            LoggedInUser.CompanyId,
            LoggedInUser.UserId,
            request.FromDate,
            request.ToDate,
            request.VoucherStatus,
            cancellationToken);

        string fileStem = "PaymentRegister";
        return await RenderFileAsync(ReportCatalog.PaymentRegister, rows, export, fileStem, cancellationToken);
    }

    [HttpGet("ap-aging")]
    public async Task<IActionResult> GetApAging(
        [FromQuery] ApAgingReportRequest request,
        [FromQuery] ReportExportQuery export,
        CancellationToken cancellationToken)
    {
        var rows = await reportService.GetApAgingReportAsync(
            LoggedInUser.CompanyId,
            LoggedInUser.UserId,
            request.AsOfDate!.Value,
            request.SupplierId,
            cancellationToken);

        string fileStem = $"ApAging_{request.AsOfDate:yyyy-MM-dd}";
        return await RenderFileAsync(ReportCatalog.ApAging, rows, export, fileStem, cancellationToken);
    }

    [HttpGet("voucher/{voucherId:long}")]
    public async Task<IActionResult> GetVoucherReport(
        long voucherId,
        [FromQuery] ReportExportQuery export,
        CancellationToken cancellationToken)
    {
        var rows = await reportService.GetVoucherReportAsync(
            LoggedInUser.CompanyId,
            voucherId,
            cancellationToken);

        string fileStem = $"Voucher_{voucherId}";
        return await RenderFileAsync(ReportCatalog.Voucher, rows, export, fileStem, cancellationToken);
    }

    private async Task<IActionResult> RenderFileAsync(
        ReportDefinition definition,
        System.Collections.IEnumerable rows,
        ReportExportQuery export,
        string fileStem,
        CancellationToken cancellationToken)
    {
        if (!ReportExportFormatParser.TryParse(export?.Format, out ReportExportFormat format))
        {
            return BadRequest(new ResponseMessage<bool>
            {
                ErrorMessage = "format must be pdf or excel.",
            });
        }

        var list = rows.Cast<object>().ToList();
        if (list.Count == 0)
        {
            return NotFound(new ResponseMessage<bool>
            {
                ErrorMessage = "No report data for the selected filters.",
            });
        }

        byte[] fileBytes = await rdlcReportRenderer.RenderAsync(
            definition,
            list,
            format,
            cancellationToken);

        string extension = ReportExportFormatParser.GetFileExtension(format);
        string contentType = ReportExportFormatParser.GetContentType(format);
        string downloadName = fileStem + extension;

        return File(fileBytes, contentType, downloadName);
    }
}