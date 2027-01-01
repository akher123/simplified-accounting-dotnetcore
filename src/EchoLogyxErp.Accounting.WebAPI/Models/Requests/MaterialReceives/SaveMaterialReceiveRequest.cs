using System.ComponentModel.DataAnnotations;

namespace EchoLogyxErp.Accounting.WebAPI.Models.Requests.MaterialReceives;

// The lengths follow the database columns; longer text would be cut off by the stored procedure.
public class SaveMaterialReceiveRequest
{
    public long MaterialReceiveId { get; set; }

    [Required(ErrorMessage = "mrrNo is required.")]
    [StringLength(50)]
    public string MRRNo { get; set; } = string.Empty;

    [StringLength(50)]
    public string PoNo { get; set; } = string.Empty;

    [Range(1, int.MaxValue, ErrorMessage = "supplierId is required.")]
    public int SupplierId { get; set; }

    [Required(ErrorMessage = "receiveNo is required.")]
    [StringLength(30)]
    public string ReceiveNo { get; set; } = string.Empty;

    [Required(ErrorMessage = "receiveDate is required.")]
    public DateTime? ReceiveDate { get; set; }

    [StringLength(50)]
    public string? BillNo { get; set; }

    public DateTime? BillDate { get; set; }

    [Range(1, long.MaxValue, ErrorMessage = "accountId is required.")]
    public long AccountId { get; set; }

    [StringLength(250)]
    public string? Remarks { get; set; }
}
