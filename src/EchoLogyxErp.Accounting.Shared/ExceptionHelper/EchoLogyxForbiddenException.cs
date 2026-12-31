using EchoLogyxErp.Accounting.Shared.ExceptionHelper;
using System.Net;

namespace Ids.Core.Shared
{
    public class EchoLogyxForbiddenException: EchoLogyxException
    {
        public EchoLogyxForbiddenException(string message)
                : base(message, (int)HttpStatusCode.Forbidden)
        {
        }
        /// <summary>
        /// Optional Constructor that takes input for a String Format
        /// </summary>
        /// <param name="format">A string to format</param>
        /// <param name="args">input arguments for formatting the string</param>
        public EchoLogyxForbiddenException(string format, params object[] args)
            : this(string.Format(format, args))
        {
        }
    }
}
