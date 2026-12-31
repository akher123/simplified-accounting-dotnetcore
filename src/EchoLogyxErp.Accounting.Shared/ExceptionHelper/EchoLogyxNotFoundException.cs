using System.Net;
namespace EchoLogyxErp.Accounting.Shared.ExceptionHelper;

[Serializable]
public class EchoLogyxNotFoundException: EchoLogyxException
{
    public EchoLogyxNotFoundException(string message)
      : base(message, (int)HttpStatusCode.NotFound)
    {
    }

    public EchoLogyxNotFoundException(string format, params object[] args)
        : this(string.Format(format, args))
    {
    }
}
