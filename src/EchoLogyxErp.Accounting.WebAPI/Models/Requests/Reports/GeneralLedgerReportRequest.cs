using System.ComponentModel.DataAnnotations;
using EchoLogyxErp.Accounting.WebAPI.Models.Requests.Common;

namespace EchoLogyxErp.Accounting.WebAPI.Models.Requests.Reports;

public class GeneralLedgerReportRequest : DateRangeReportRequest
{
    [Range(1, long.MaxValue, ErrorMessage = "accountId is required.")]
    public long AccountId { get; set; }
}