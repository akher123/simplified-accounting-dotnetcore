using System.ComponentModel.DataAnnotations;

namespace EchoLogyxErp.Accounting.WebAPI.Models.Requests.MasterData;

public class CurrencySaveRequest
{
    public long CurrencyId { get; set; }

    [Required(ErrorMessage = "currencyCode is required.")]
    [StringLength(10)]
    public string CurrencyCode { get; set; } = string.Empty;

    [Required(ErrorMessage = "currencyName is required.")]
    [StringLength(100)]
    public string CurrencyName { get; set; } = string.Empty;

    [Range(typeof(decimal), "0.0000001", "79228162514264337593543950335")]
    public decimal ExchangeRate { get; set; } = 1m;

    [StringLength(500)]
    public string Remarks { get; set; } = string.Empty;
}