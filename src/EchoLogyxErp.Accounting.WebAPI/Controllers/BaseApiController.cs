using EchoLogyxErp.Accounting.Shared;
using EchoLogyxErp.Accounting.WebAPI.Providers;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace EchoLogyxErp.Accounting.WebAPI.Controllers
{
    [Authorize]
    public abstract class BaseApiController<T> : ControllerBase
    {
        public ILoggedInUser LoggedInUser
        {
            get
            {
                ILoggedInUserService loggedInUserService = HttpContext.RequestServices.GetService<ILoggedInUserService>() as ILoggedInUserService;
                return loggedInUserService.LoggedInUser;
            }
        }
    }
}
