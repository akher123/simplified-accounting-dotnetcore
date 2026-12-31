namespace EchoLogyxErp.Accounting.WebAPI.Reporting;

public interface IRdlcReportRenderer
{
    Task<byte[]> RenderAsync(
        ReportDefinition definition,
        IEnumerable<object> data,
        ReportExportFormat format,
        CancellationToken cancellationToken = default);
}