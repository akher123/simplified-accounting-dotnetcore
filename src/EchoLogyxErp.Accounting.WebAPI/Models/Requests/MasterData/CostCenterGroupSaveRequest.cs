using System.ComponentModel.DataAnnotations;

namespace EchoLogyxErp.Accounting.WebAPI.Models.Requests.MasterData;

public class CostCenterGroupSaveRequest
{
    public long CostCenterGroupId { get; set; }

    [Required(ErrorMessage = "groupName is required.")]
    [StringLength(200)]
    public string GroupName { get; set; } = string.Empty;

    [StringLength(500)]
    public string Remarks { get; set; } = string.Empty;
}