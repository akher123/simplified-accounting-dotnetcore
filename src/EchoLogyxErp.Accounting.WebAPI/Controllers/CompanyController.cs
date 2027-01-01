namespace EchoLogyxErp.Accounting.WebAPI.Controllers;

[Route(EchologyxRoutePrefix.Companies)]
public class CompanyController : BaseApiController<CompanyController>
{
    private readonly ICompanyService companyService;

    public CompanyController(ICompanyService companyService)
    {
        this.companyService = companyService;
    }

    [HttpGet("get-companies")]
    public async Task<ActionResult<ResponseMessage<List<Company>>>> GetCompaniesAsync( [FromQuery] PagedSearchRequest request,CancellationToken cancellationToken = default)
    {
        IEnumerable<Company> result = await companyService.GetCompaniesAsync(cancellationToken);
        var query = result.AsEnumerable();

        if (!string.IsNullOrWhiteSpace(request.SearchText))
        {
            string search = request.SearchText.Trim();
            query = query.Where(c =>
                (c.CompanyCode?.Contains(search, StringComparison.OrdinalIgnoreCase) ?? false)
                || (c.CompanyName?.Contains(search, StringComparison.OrdinalIgnoreCase) ?? false));
        }

        var list = query
            .Skip((request.PageNumber - 1) * request.PageSize)
            .Take(request.PageSize)
            .ToList();

        return Ok(new ResponseMessage<List<Company>>
        {
            Result = list,
            Total = query.Count(),
        });
    }

    [HttpGet("get-company-by-id/{id:long}")]
    public async Task<ActionResult<ResponseMessage<Company>>> GetByIdAsync(long id, CancellationToken cancellationToken)
    {
        Company company = await companyService.GetCompanyByIdAsync(id, cancellationToken);
        return Ok(new ResponseMessage<Company> { Result = company });
    }

    [Authorize(Roles = RoleGroups.Administrators)]
    [HttpPost("create-company")]
    public async Task<ActionResult<ResponseMessage<long>>> CreateAsync( [FromBody] CompanySaveRequest request,CancellationToken cancellationToken)
    {
        var company = MapCompany(request);
        company.CreatedBy = LoggedInUser.UserId;

        long id = await companyService.CreateCompanyAsync(company, cancellationToken);
        return Ok(new ResponseMessage<long> { Result = id });
    }

    [Authorize(Roles = RoleGroups.Administrators)]
    [HttpPut("update-company/{id:long}")]
    public async Task<ActionResult<ResponseMessage<bool>>> UpdateCompanyAsync(long id,[FromBody] CompanySaveRequest request,CancellationToken cancellationToken)
    {
        var company = MapCompany(request);
        company.CompanyId = id;
        company.UpdatedBy = LoggedInUser.UserId;

        bool updated = await companyService.UpdateCompanyAsync(company, cancellationToken);
        if (!updated)
        {
            return NotFound(new ResponseMessage<bool> { ErrorMessage = "Company not found." });
        }

        return Ok(new ResponseMessage<bool> { Result = true });
    }

    [Authorize(Roles = RoleGroups.Administrators)]
    [HttpDelete("delete-company/{id:long}")]
    public async Task<ActionResult<ResponseMessage<bool>>> DeleteCompanyAsync(long id, CancellationToken cancellationToken)
    {
        bool deleted = await companyService.DeleteCompanyAsync(id, cancellationToken);
        if (!deleted)
        {
            return NotFound(new ResponseMessage<bool> { ErrorMessage = "Company not found." });
        }

        return Ok(new ResponseMessage<bool> { Result = true });
    }

    private static Company MapCompany(CompanySaveRequest request) => new()
    {
        CompanyId = request.CompanyId,
        CompanyCode = request.CompanyCode.Trim(),
        CompanyName = request.CompanyName.Trim(),
        Description = request.Description?.Trim(),
        Prefix = request.Prefix?.Trim(),
        Address = request.Address?.Trim(),
    };
}