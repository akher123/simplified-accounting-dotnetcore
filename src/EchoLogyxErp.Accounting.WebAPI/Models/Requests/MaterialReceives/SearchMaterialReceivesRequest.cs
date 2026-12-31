using EchoLogyxErp.Accounting.WebAPI.Models.Requests.Common;

namespace EchoLogyxErp.Accounting.WebAPI.Models.Requests.MaterialReceives;

public class SearchMaterialReceivesRequest : PagedRequest
{
    public string SearchMrrNo { get; set; } = string.Empty;

    public string SearchReceiveNo { get; set; } = string.Empty;

    public DateTime? SearchReceiveDate { get; set; }

    public string SearchPoNo { get; set; } = string.Empty;

    public int? SupplierId { get; set; }
}