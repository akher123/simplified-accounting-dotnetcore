using System.ComponentModel.DataAnnotations;

namespace EchoLogyxErp.Accounting.WebAPI.Models.Requests.Vouchers;

public class PendingBillsRequest
{
    [Range(1, long.MaxValue, ErrorMessage = "accountId is required.")]
    public long AccountId { get; set; }

    public DateTime? FromDate { get; set; }

    public DateTime? ToDate { get; set; }
}