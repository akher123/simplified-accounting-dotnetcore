using System.ComponentModel.DataAnnotations;

namespace EchoLogyxErp.Accounting.WebAPI.Models.Requests.SupplierBills;

public class SaveSupplierBillDraftRequest : IValidatableObject
{
    public long? SupplierBillId { get; set; }

    [Range(1, int.MaxValue, ErrorMessage = "supplierId is required.")]
    public int SupplierId { get; set; }

    [Required(ErrorMessage = "billDate is required.")]
    public DateTime? BillDate { get; set; }

    [StringLength(2000)]
    public string Remarks { get; set; } = string.Empty;

    public List<long> MaterialReceiveIds { get; set; } = [];

    public IEnumerable<ValidationResult> Validate(ValidationContext validationContext)
    {
        if (MaterialReceiveIds == null || MaterialReceiveIds.All(id => id <= 0))
        {
            yield return new ValidationResult(
                "At least one materialReceiveId is required.",
                [nameof(MaterialReceiveIds)]);
        }
    }
}