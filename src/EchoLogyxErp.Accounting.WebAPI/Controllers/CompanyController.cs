using EchoLogyxErp.Accounting.Data.Entities;
using EchoLogyxErp.Accounting.Service.Services;
using EchoLogyxErp.Accounting.Shared;
using Microsoft.AspNetCore.Mvc;

namespace EchoLogyxErp.Accounting.WebAPI.Controllers
{
    [Route(EchologyxRoutePrefix.Company)]
    public class CompanyController : BaseApiController<CompanyController>
    {
        private readonly ICompanyService companyService;
        public CompanyController(ICompanyService companyService)
        {
            this.companyService= companyService;
        }


        [HttpGet, Route("get-Companies")]
        public async Task<ActionResult> GetCompanies(int pageSize, int pageNumber, string searchText = "", CancellationToken cancellationToken = default)
        {
            var result = await companyService.GetCompaniesAsync(cancellationToken);
            return Ok(new ResponseMessage<List<Company>>()
            {
                Result = result.ToList()
            });
        }
    }
}
