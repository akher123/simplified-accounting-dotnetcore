using EchoLogyxErp.Accounting.Service.Services;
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
    }
}
