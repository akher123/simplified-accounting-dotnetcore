using EchoLogyxErp.Accounting.Shared.ExceptionHelper;
using System.Net;
namespace Ids.Core.Shared
{
    [Serializable]
    public  class EchoLogyxInternalServerException: EchoLogyxException
    {
        public EchoLogyxInternalServerException(string message)
         : base(message, (int)HttpStatusCode.InternalServerError)
        {
        }

        /// <summary>
        /// Optional Constructor that takes input for a String Format
        /// </summary>
        /// <param name="format">A string to format</param>
        /// <param name="args">input arguments for formatting the string</param>
        public EchoLogyxInternalServerException(string format, params object[] args)
            : base(string.Format(format, args), (int)HttpStatusCode.InternalServerError)
        {
        }
    }
}
