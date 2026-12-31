using System.ComponentModel.DataAnnotations;

namespace EchoLogyxErp.Accounting.WebAPI.Models.Requests.MaterialReceives;

public class SaveMaterialReceiveTempLineRequest
{
    public long MaterialReceiveTempDetailId { get; set; }

    [Range(1, int.MaxValue, ErrorMessage = "itemId is required.")]
    public int ItemId { get; set; }

    [Range(typeof(decimal), "0.0001", "79228162514264337593543950335", ErrorMessage = "quantity must be greater than zero.")]
    public decimal Quantity { get; set; }

    [Range(typeof(decimal), "0", "79228162514264337593543950335")]
    public decimal Rate { get; set; }
}