using System.ComponentModel.DataAnnotations;

namespace EchoLogyxErp.Accounting.WebAPI.Models.Requests.MasterData;

public class GlAccountsQueryRequest
{
    [Range(1, long.MaxValue, ErrorMessage = "accountMainId is required.")]
    public long AccountMainId { get; set; }

    public string SearchText { get; set; } = string.Empty;
}