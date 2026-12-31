using System.Net;
namespace EchoLogyxErp.Accounting.Shared.ExceptionHelper;

[Serializable]
public class EchoLogyxUnauthorizedException: EchoLogyxException
{
    public EchoLogyxUnauthorizedException(string message)
    : base(message, (int)HttpStatusCode.Unauthorized)
    {

    }
    public EchoLogyxUnauthorizedException(string format, params object[] args)
        : this(string.Format(format, args))
    {
    }
}
