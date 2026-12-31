using System.Globalization;
using System.Text;
using Microsoft.Reporting.NETCore;

namespace EchoLogyxErp.Accounting.WebAPI.Reporting;

public sealed class RdlcReportRenderer : IRdlcReportRenderer
{
    private readonly IWebHostEnvironment environment;
    private readonly ILogger<RdlcReportRenderer> logger;

    public RdlcReportRenderer(IWebHostEnvironment environment, ILogger<RdlcReportRenderer> logger)
    {
        this.environment = environment;
        this.logger = logger;
    }

    public Task<byte[]> RenderAsync(
        ReportDefinition definition,
        IEnumerable<object> data,
        ReportExportFormat format,
        CancellationToken cancellationToken = default)
    {
        cancellationToken.ThrowIfCancellationRequested();

        string reportPath = Path.Combine(environment.ContentRootPath, "Reports", definition.FileName);
        if (!File.Exists(reportPath))
        {
            throw new FileNotFoundException($"Report template not found: {definition.FileName}", reportPath);
        }

        return Task.Run(() => RenderReport(reportPath, definition, data, format), cancellationToken);
    }

    private byte[] RenderReport(
        string reportPath,
        ReportDefinition definition,
        IEnumerable<object> data,
        ReportExportFormat format)
    {
        string renderFormat = ReportExportFormatParser.GetRenderFormat(format);
        using var reportStream = File.OpenRead(reportPath);
        using var localReport = new LocalReport();
        localReport.LoadReportDefinition(reportStream);
        localReport.DataSources.Add(new ReportDataSource(definition.DataSetName, data));

        string deviceInfo = null;
        if (format == ReportExportFormat.Pdf && definition.UseVoucherPdfDeviceInfo)
        {
            deviceInfo = BuildVoucherDeviceInfo();
        }

        byte[] bytes = string.IsNullOrEmpty(deviceInfo)
            ? localReport.Render(renderFormat)
            : localReport.Render(renderFormat, deviceInfo);

        return bytes;
    }

    private static string BuildVoucherDeviceInfo()
    {
        const double pageWidth = 8.27;
        const double pageHeight = 5.84;
        const double marginTop = 0.2;
        const double marginLeft = 0.4;
        const double marginRight = 0.1;
        const double marginBottom = 1.0;

        var sb = new StringBuilder();
        sb.Append("<DeviceInfo>");
        sb.AppendFormat(CultureInfo.InvariantCulture, "<OutputFormat>{0}</OutputFormat>", 2);
        sb.AppendFormat(CultureInfo.InvariantCulture, "<PageWidth>{0}in</PageWidth>", pageWidth);
        sb.AppendFormat(CultureInfo.InvariantCulture, "<PageHeight>{0}in</PageHeight>", pageHeight);
        sb.AppendFormat(CultureInfo.InvariantCulture, "<MarginTop>{0}in</MarginTop>", marginTop);
        sb.AppendFormat(CultureInfo.InvariantCulture, "<MarginLeft>{0}in</MarginLeft>", marginLeft);
        sb.AppendFormat(CultureInfo.InvariantCulture, "<MarginRight>{0}in</MarginRight>", marginRight);
        sb.AppendFormat(CultureInfo.InvariantCulture, "<MarginBottom>{0}in</MarginBottom>", marginBottom);
        sb.Append("</DeviceInfo>");
        return sb.ToString();
    }
}