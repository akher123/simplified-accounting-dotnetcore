using System.ComponentModel.DataAnnotations;

namespace EchoLogyxErp.Accounting.WebAPI.Models.Requests.MasterData;

public class VoucherTypeSaveRequest
{
    public long VoucherTypeId { get; set; }

    [Required(ErrorMessage = "typeName is required.")]
    [StringLength(100)]
    public string TypeName { get; set; } = string.Empty;

    [Required(ErrorMessage = "typeCode is required.")]
    [StringLength(10)]
    public string TypeCode { get; set; } = string.Empty;

    [StringLength(500)]
    public string Remarks { get; set; } = string.Empty;
}