namespace EchoLogyxErp.Accounting.WebAPI.Reporting;

public static class ReportCatalog
{
    public static readonly ReportDefinition TrialBalance = new()
    {
        FileName = "TrialBalanceReport.rdlc",
        DataSetName = "TrialBalanceReportDataSet",
    };

    public static readonly ReportDefinition GeneralLedger = new()
    {
        FileName = "LedgerReport.rdlc",
        DataSetName = "LedgerReportDataSet",
    };

    public static readonly ReportDefinition SupplierLedger = new()
    {
        FileName = "SupplierLedgerReport.rdlc",
        DataSetName = "SupplierLedgerReportDataSet",
    };

    public static readonly ReportDefinition PaymentRegister = new()
    {
        FileName = "PaymentRegisterReport.rdlc",
        DataSetName = "PaymentRegisterReportDataSet",
    };

    public static readonly ReportDefinition ApAging = new()
    {
        FileName = "ApAgingReport.rdlc",
        DataSetName = "ApAgingReportDataSet",
    };

    public static readonly ReportDefinition Voucher = new()
    {
        FileName = "VoucherReport.rdlc",
        DataSetName = "VoucherReportDataSet",
        UseVoucherPdfDeviceInfo = true,
    };
}