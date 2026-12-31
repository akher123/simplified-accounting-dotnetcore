using System.ComponentModel.DataAnnotations;

namespace EchoLogyxErp.Accounting.WebAPI.Models.Requests.Vouchers;

public class SaveVoucherTempLineRequest
{
    public long VoucherTempLineId { get; set; }

    [Range(1, long.MaxValue, ErrorMessage = "voucherTypeId is required.")]
    public long VoucherTypeId { get; set; }

    [Required(ErrorMessage = "voucherTypeCode is required.")]
    [StringLength(10)]
    public string VoucherTypeCode { get; set; } = string.Empty;

    [Range(1, long.MaxValue, ErrorMessage = "accountId is required.")]
    public long AccountId { get; set; }

    [Range(1, long.MaxValue, ErrorMessage = "costCenterId is required.")]
    public long CostCenterId { get; set; }

    public long? CurrencyId { get; set; }

    [Range(typeof(decimal), "0", "79228162514264337593543950335")]
    public decimal DebitAmount { get; set; }

    [Range(typeof(decimal), "0", "79228162514264337593543950335")]
    public decimal CreditAmount { get; set; }

    [StringLength(500)]
    public string Description { get; set; } = string.Empty;

    public decimal? ExchangeRate { get; set; }

    [StringLength(100)]
    public string BillNo { get; set; } = string.Empty;

    [StringLength(100)]
    public string BillReferenceNo { get; set; } = string.Empty;

    [StringLength(100)]
    public string BillDetailNo { get; set; } = string.Empty;

    [StringLength(200)]
    public string BillKey { get; set; } = string.Empty;
}