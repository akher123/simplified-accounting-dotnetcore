namespace EchoLogyxErp.Accounting.WebAPI.Reporting;

public sealed class ReportDefinition
{
    public required string FileName { get; init; }

    public required string DataSetName { get; init; }

    public bool UseVoucherPdfDeviceInfo { get; init; }
}