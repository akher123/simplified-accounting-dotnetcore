using System.ComponentModel.DataAnnotations;

namespace EchoLogyxErp.Accounting.WebAPI.Models.Requests.Common;

public class DateRangeReportRequest : IValidatableObject
{
    [Required(ErrorMessage = "fromDate is required.")]
    public DateTime? FromDate { get; set; }

    [Required(ErrorMessage = "toDate is required.")]
    public DateTime? ToDate { get; set; }

    public IEnumerable<ValidationResult> Validate(ValidationContext validationContext)
    {
        if (FromDate.HasValue && ToDate.HasValue && FromDate.Value.Date > ToDate.Value.Date)
        {
            yield return new ValidationResult(
                "fromDate must be on or before toDate.",
                [nameof(FromDate), nameof(ToDate)]);
        }
    }
}