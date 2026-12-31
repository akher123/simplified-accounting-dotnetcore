using System.ComponentModel.DataAnnotations;

namespace EchoLogyxErp.Accounting.WebAPI.Models.Requests.MasterData;

public class SupplierSaveRequest
{
    public int SupplierId { get; set; }

    [Required(ErrorMessage = "supplierName is required.")]
    [StringLength(200)]
    public string SupplierName { get; set; } = string.Empty;

    [StringLength(100)]
    public string ContactPerson { get; set; } = string.Empty;

    [StringLength(50)]
    public string Phone { get; set; } = string.Empty;

    [EmailAddress]
    [StringLength(100)]
    public string Email { get; set; } = string.Empty;

    [StringLength(500)]
    public string Address { get; set; } = string.Empty;

    [StringLength(100)]
    public string City { get; set; } = string.Empty;

    [StringLength(100)]
    public string Country { get; set; } = string.Empty;

    public long? PayableAccountId { get; set; }

    public bool IsActive { get; set; } = true;
}