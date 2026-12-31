using System.ComponentModel.DataAnnotations;

namespace EchoLogyxErp.Accounting.WebAPI.Models.Requests.MasterData;

public class PaymentModeSaveRequest
{
    public long PaymentModeId { get; set; }

    [Required(ErrorMessage = "modeName is required.")]
    [StringLength(100)]
    public string ModeName { get; set; } = string.Empty;

    [Required(ErrorMessage = "modeCode is required.")]
    [StringLength(20)]
    public string ModeCode { get; set; } = string.Empty;

    [StringLength(20)]
    public string ShortName { get; set; } = string.Empty;

    [StringLength(500)]
    public string Remarks { get; set; } = string.Empty;
}