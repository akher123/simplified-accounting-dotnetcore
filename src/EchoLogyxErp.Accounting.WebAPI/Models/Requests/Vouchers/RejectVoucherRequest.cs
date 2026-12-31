using System.ComponentModel.DataAnnotations;

namespace EchoLogyxErp.Accounting.WebAPI.Models.Requests.Vouchers;

public class RejectVoucherRequest
{
    [Required(ErrorMessage = "rejectionReason is required.")]
    [StringLength(2000)]
    public string RejectionReason { get; set; } = string.Empty;
}