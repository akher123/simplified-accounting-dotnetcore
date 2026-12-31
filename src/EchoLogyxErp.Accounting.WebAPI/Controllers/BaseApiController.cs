using EchoLogyxErp.Accounting.Shared;
using EchoLogyxErp.Accounting.Service.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace EchoLogyxErp.Accounting.WebAPI.Controllers;

[Authorize]
[ApiController]
public abstract class BaseApiController<T> : ControllerBase
{
    public ILoggedInUser LoggedInUser
    {
        get
        {
            var loggedInUserService = HttpContext.RequestServices.GetRequiredService<ILoggedInUserService>();
            return loggedInUserService.LoggedInUser;
        }
    }
}
