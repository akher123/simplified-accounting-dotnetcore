namespace EchoLogyxErp.Accounting.WebAPI.Models.Requests.Reports;

public class PaymentRegisterReportRequest
{
    public DateTime? FromDate { get; set; }

    public DateTime? ToDate { get; set; }

    public string VoucherStatus { get; set; } = "Approved";
}