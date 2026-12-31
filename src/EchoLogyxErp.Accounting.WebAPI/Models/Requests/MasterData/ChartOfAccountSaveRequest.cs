using System.ComponentModel.DataAnnotations;

namespace EchoLogyxErp.Accounting.WebAPI.Models.Requests.MasterData;

public class ChartOfAccountSaveRequest
{
    public long RecordId { get; set; }

    [StringLength(20)]
    public string ControlCode { get; set; } = string.Empty;

    [StringLength(20)]
    public string ChildControlCode { get; set; } = string.Empty;

    [StringLength(20)]
    public string ParentCode { get; set; } = string.Empty;

    [StringLength(20)]
    public string Code { get; set; } = string.Empty;

    [StringLength(20)]
    public string MapCode { get; set; } = string.Empty;

    [Required(ErrorMessage = "name is required.")]
    [StringLength(200)]
    public string Name { get; set; } = string.Empty;
}