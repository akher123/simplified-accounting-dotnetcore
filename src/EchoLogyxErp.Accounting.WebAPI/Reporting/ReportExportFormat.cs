namespace EchoLogyxErp.Accounting.WebAPI.Reporting;

public enum ReportExportFormat
{
    Pdf,
    Excel,
}

public static class ReportExportFormatParser
{
    public static bool TryParse(string value, out ReportExportFormat format)
    {
        format = ReportExportFormat.Pdf;
        if (string.IsNullOrWhiteSpace(value))
        {
            format = ReportExportFormat.Pdf;
            return true;
        }

        switch (value.Trim().ToLowerInvariant())
        {
            case "pdf":
                format = ReportExportFormat.Pdf;
                return true;
            case "excel":
            case "xlsx":
                format = ReportExportFormat.Excel;
                return true;
            default:
                return false;
        }
    }

    public static string GetRenderFormat(ReportExportFormat format) =>
        format switch
        {
            ReportExportFormat.Pdf => "PDF",
            ReportExportFormat.Excel => "EXCELOPENXML",
            _ => "PDF",
        };

    public static string GetContentType(ReportExportFormat format) =>
        format switch
        {
            ReportExportFormat.Pdf => "application/pdf",
            ReportExportFormat.Excel => "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
            _ => "application/octet-stream",
        };

    public static string GetFileExtension(ReportExportFormat format) =>
        format switch
        {
            ReportExportFormat.Pdf => ".pdf",
            ReportExportFormat.Excel => ".xlsx",
            _ => ".bin",
        };
}