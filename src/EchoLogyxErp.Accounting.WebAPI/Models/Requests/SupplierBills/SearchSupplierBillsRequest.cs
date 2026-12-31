using EchoLogyxErp.Accounting.WebAPI.Models.Requests.Common;

namespace EchoLogyxErp.Accounting.WebAPI.Models.Requests.SupplierBills;

public class SearchSupplierBillsRequest : PagedRequest
{
    public string SearchBillNo { get; set; } = string.Empty;

    public int? SupplierId { get; set; }

    public string Status { get; set; } = string.Empty;

    public DateTime? SearchBillDate { get; set; }
}