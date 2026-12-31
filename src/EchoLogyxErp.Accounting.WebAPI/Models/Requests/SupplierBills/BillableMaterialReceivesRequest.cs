using System.ComponentModel.DataAnnotations;

namespace EchoLogyxErp.Accounting.WebAPI.Models.Requests.SupplierBills;

public class BillableMaterialReceivesRequest
{
    [Range(1, int.MaxValue, ErrorMessage = "supplierId is required.")]
    public int SupplierId { get; set; }

    public long? SupplierBillId { get; set; }

    public DateTime? ReceiveDateFrom { get; set; }

    public DateTime? ReceiveDateTo { get; set; }
}