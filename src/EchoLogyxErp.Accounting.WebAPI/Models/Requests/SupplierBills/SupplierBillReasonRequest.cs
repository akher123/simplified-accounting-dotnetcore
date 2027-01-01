using System.ComponentModel.DataAnnotations;

namespace EchoLogyxErp.Accounting.WebAPI.Models.Requests.SupplierBills;

public class SupplierBillReasonRequest
{
    // Required for a rejection only, which the service checks. A return may have no comment.
    [StringLength(500)]
    public string? Reason { get; set; }
}
