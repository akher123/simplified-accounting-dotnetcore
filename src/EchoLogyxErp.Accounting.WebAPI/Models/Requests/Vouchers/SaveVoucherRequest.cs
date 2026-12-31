using System.ComponentModel.DataAnnotations;
using EchoLogyxErp.Accounting.Shared.Constent;

namespace EchoLogyxErp.Accounting.WebAPI.Models.Requests.Vouchers;

public class SaveVoucherRequest
{
    public long VoucherId { get; set; }

    [Range(1, long.MaxValue, ErrorMessage = "voucherTypeId is required.")]
    public long VoucherTypeId { get; set; }

    public long? PaymentModeId { get; set; }

    [Required(ErrorMessage = "postNo is required.")]
    [StringLength(50)]
    public string PostNo { get; set; } = string.Empty;

    [Required(ErrorMessage = "postDate is required.")]
    public DateTime? PostDate { get; set; }

    [Required(ErrorMessage = "voucherNo is required.")]
    [StringLength(50)]
    public string VoucherNo { get; set; } = string.Empty;

    [StringLength(500)]
    public string Description { get; set; } = string.Empty;

    [StringLength(100)]
    public string ReferenceNo { get; set; } = string.Empty;

    [StringLength(100)]
    public string DinNo { get; set; } = string.Empty;

    [StringLength(50)]
    public string ChequeNo { get; set; } = string.Empty;

    public DateTime? ChequeDate { get; set; }

    [StringLength(20)]
    public string PayType { get; set; } = string.Empty;

    [StringLength(200)]
    public string AccountName { get; set; } = string.Empty;

    public string VoucherStatus { get; set; } = VoucherStatusCodes.Submitted;
}