using Microsoft.AspNetCore.Authorization;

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
