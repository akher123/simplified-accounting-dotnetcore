using System.ComponentModel.DataAnnotations;

namespace EchoLogyxErp.Accounting.WebAPI.Models.Requests.Reports;

public class ReportExportQuery
{
    [RegularExpression("^(?i)(pdf|excel|xlsx)$", ErrorMessage = "format must be pdf or excel.")]
    public string Format { get; set; } = "pdf";
}