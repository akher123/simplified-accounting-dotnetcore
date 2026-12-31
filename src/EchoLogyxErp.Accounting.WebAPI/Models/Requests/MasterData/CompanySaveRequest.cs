using System.ComponentModel.DataAnnotations;

namespace EchoLogyxErp.Accounting.WebAPI.Models.Requests.MasterData;

public class CompanySaveRequest
{
  public long CompanyId { get; set; }

  [Required(ErrorMessage = "companyCode is required.")]
  [StringLength(50)]
  public string CompanyCode { get; set; } = string.Empty;

  [Required(ErrorMessage = "companyName is required.")]
  [StringLength(200)]
  public string CompanyName { get; set; } = string.Empty;

  [StringLength(500)]
  public string Description { get; set; } = string.Empty;

  [StringLength(20)]
  public string Prefix { get; set; } = string.Empty;

  [StringLength(500)]
  public string Address { get; set; } = string.Empty;
}