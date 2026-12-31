using System.ComponentModel.DataAnnotations;

namespace EchoLogyxErp.Accounting.WebAPI.Models.Requests.Reports;

public class ApAgingReportRequest
{
    [Required(ErrorMessage = "asOfDate is required.")]
    public DateTime? AsOfDate { get; set; }

    public int? SupplierId { get; set; }
}