using System.ComponentModel.DataAnnotations;

namespace EchoLogyxErp.Accounting.WebAPI.Models.Requests.Common;

public class PagedRequest
{
    [Range(1, int.MaxValue, ErrorMessage = "pageNumber must be at least 1.")]
    public int PageNumber { get; set; } = 1;

    [Range(1, 500, ErrorMessage = "pageSize must be between 1 and 500.")]
    public int PageSize { get; set; } = 20;
}