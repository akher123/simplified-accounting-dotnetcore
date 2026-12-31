using EchoLogyxErp.Accounting.Data.Entities;
using EchoLogyxErp.Accounting.Service.Services;
using EchoLogyxErp.Accounting.Shared;
using EchoLogyxErp.Accounting.WebAPI.Models.Requests.Common;
using EchoLogyxErp.Accounting.WebAPI.Models.Requests.MasterData;
using Microsoft.AspNetCore.Mvc;

namespace EchoLogyxErp.Accounting.WebAPI.Controllers;

[ApiController]
[Route(EchologyxRoutePrefix.Companies)]
public class CompanyController : BaseApiController<CompanyController>
{
    private readonly ICompanyService companyService;

    public CompanyController(ICompanyService companyService)
    {
        this.companyService = companyService;
    }

    [HttpGet("list")]
    public async Task<ActionResult<ResponseMessage<List<Company>>>> GetCompanies(
        [FromQuery] PagedSearchRequest request,
        CancellationToken cancellationToken = default)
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

    [HttpGet("{id:long}")]
    public async Task<ActionResult<ResponseMessage<Company>>> GetById(long id, CancellationToken cancellationToken)
    {
        Company company = await companyService.GetCompanyByIdAsync(id, cancellationToken);
        return Ok(new ResponseMessage<Company> { Result = company });
    }

    [HttpPost]
    public async Task<ActionResult<ResponseMessage<long>>> Create(
        [FromBody] CompanySaveRequest request,
        CancellationToken cancellationToken)
    {
        var company = MapCompany(request);
        company.CreatedBy = LoggedInUser.UserId;

        long id = await companyService.CreateCompanyAsync(company, cancellationToken);
        return Ok(new ResponseMessage<long> { Result = id });
    }

    [HttpPut("{id:long}")]
    public async Task<ActionResult<ResponseMessage<bool>>> Update(
        long id,
        [FromBody] CompanySaveRequest request,
        CancellationToken cancellationToken)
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

    [HttpDelete("{id:long}")]
    public async Task<ActionResult<ResponseMessage<bool>>> Delete(long id, CancellationToken cancellationToken)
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