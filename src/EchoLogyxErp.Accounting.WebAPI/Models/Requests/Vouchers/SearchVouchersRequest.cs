using EchoLogyxErp.Accounting.WebAPI.Models.Requests.Common;

namespace EchoLogyxErp.Accounting.WebAPI.Models.Requests.Vouchers;

public class SearchVouchersRequest : PagedRequest
{
    public string SearchPostNo { get; set; } = string.Empty;

    public string SearchVoucherNo { get; set; } = string.Empty;

    public DateTime? SearchDate { get; set; }

    public string VoucherStatus { get; set; } = string.Empty;
}