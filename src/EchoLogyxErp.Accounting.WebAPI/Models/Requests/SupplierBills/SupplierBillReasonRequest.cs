using System.ComponentModel.DataAnnotations;

namespace EchoLogyxErp.Accounting.WebAPI.Models.Requests.SupplierBills;

public class SupplierBillReasonRequest
{
    [Required(ErrorMessage = "reason is required.")]
    [StringLength(2000)]
    public string Reason { get; set; } = string.Empty;
}