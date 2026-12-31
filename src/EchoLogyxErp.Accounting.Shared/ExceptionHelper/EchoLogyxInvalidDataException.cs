using EchoLogyxErp.Accounting.Shared.ExceptionHelper;
using System.Net;
namespace Ids.Core.Shared
{
    [Serializable]
    public class EchoLogyxInvalidDataException : EchoLogyxException
    {

        public EchoLogyxInvalidDataException(string message)
            : base(message, (int)HttpStatusCode.BadRequest)
        {
        }

        public EchoLogyxInvalidDataException(string format, params object[] args) :
            this(string.Format(format, args))
        {

        }
    }
}
