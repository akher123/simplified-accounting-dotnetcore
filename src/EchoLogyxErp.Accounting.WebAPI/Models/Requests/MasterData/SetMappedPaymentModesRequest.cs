using System.ComponentModel.DataAnnotations;

namespace EchoLogyxErp.Accounting.WebAPI.Models.Requests.MasterData;

public class SetMappedPaymentModesRequest
{
    [Range(1, long.MaxValue, ErrorMessage = "voucherTypeId is required.")]
    public long VoucherTypeId { get; set; }

    public List<long> PaymentModeIds { get; set; } = [];
}