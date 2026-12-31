using EchoLogyxErp.Accounting.Shared.Models;

namespace EchoLogyxErp.Accounting.WebAPI.Security;

public interface IJwtTokenService
{
    string CreateToken(PortalUser user);
}