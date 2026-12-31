namespace EchoLogyxErp.Accounting.WebAPI.Models.Requests.Common;

public class PagedSearchRequest : PagedRequest
{
    public string SearchText { get; set; } = string.Empty;
}