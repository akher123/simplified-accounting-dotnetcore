using EchoLogyxErp.Accounting.Shared.ExceptionHelper;
using System.Net;
namespace Ids.Core.Shared
{
    [Serializable]
    public class EchoLogyxArgumentMissingException: EchoLogyxException
    {
        public EchoLogyxArgumentMissingException(string message)
           : base(message, (int)HttpStatusCode.BadRequest)
        {
        }
        /// <summary>
        /// Optional Constructor that takes input for a String Format
        /// </summary>
        /// <param name="format">A string to format</param>
        /// <param name="args">input arguments for formatting the string</param>
        public EchoLogyxArgumentMissingException(string format, params object[] args)
            : this(string.Format(format, args))
        {
        }
    }
}
