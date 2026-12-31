using EchoLogyxErp.Accounting.Shared;
using EchoLogyxErp.Accounting.Shared.Constent;
using EchoLogyxErp.Accounting.Shared.ExceptionHelper;
using Microsoft.AspNetCore.Http;

namespace EchoLogyxErp.Accounting.Service.Services
{
    public class LoggedInUserService : ILoggedInUserService
    {
        private readonly IHttpContextAccessor httpContextAccessor;
        public LoggedInUserService(IHttpContextAccessor httpContextAccessor)
        {
            this.httpContextAccessor = httpContextAccessor;
        }
        private readonly object userLock = new object();
        private ILoggedInUser loggedInUser;
        public ILoggedInUser LoggedInUser
        {

            get
            {

                if (loggedInUser != null)
                    return loggedInUser;
                else
                {
                    lock (userLock)
                    {
                        return GetLoggedInUser();
                    }
                }
            }
        }

        private ILoggedInUser GetLoggedInUser()
        {
            if (!httpContextAccessor.HttpContext.User.Identity.IsAuthenticated || !httpContextAccessor.HttpContext.User.HasClaim(x => x.Type == ApplicationConstants.UserID))
            {
                throw new EchoLogyxUnauthorizedException($"{nameof(GetLoggedInUser)} User not Authenticated");
            }

            string userId = httpContextAccessor.HttpContext.User.Claims.FirstOrDefault(x => x.Type == ApplicationConstants.UserID).Value;

            if (string.IsNullOrWhiteSpace(userId))
            {
                throw new EchoLogyxUnauthorizedException($"{nameof(GetLoggedInUser)} Unauthorized user");
            }

            string compId = httpContextAccessor.HttpContext.User.Claims.FirstOrDefault(x => x.Type == ApplicationConstants.CompanyId).Value;

            loggedInUser = new LoggedInUser
            {
                CompanyId = Convert.ToInt32(compId),
                UserId = Convert.ToInt32(userId),
            };
            return loggedInUser;
        }

    }
}
