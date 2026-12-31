using System.ComponentModel.DataAnnotations;

namespace EchoLogyxErp.Accounting.WebAPI.Models.Requests.MasterData;

public class CostCenterSaveRequest
{
    public long CostCenterId { get; set; }

    [Range(1, long.MaxValue, ErrorMessage = "costCenterGroupId is required.")]
    public long CostCenterGroupId { get; set; }

    [Required(ErrorMessage = "costCenterCode is required.")]
    [StringLength(50)]
    public string CostCenterCode { get; set; } = string.Empty;

    [Required(ErrorMessage = "costCenterName is required.")]
    [StringLength(200)]
    public string CostCenterName { get; set; } = string.Empty;

    [StringLength(500)]
    public string Remarks { get; set; } = string.Empty;
}