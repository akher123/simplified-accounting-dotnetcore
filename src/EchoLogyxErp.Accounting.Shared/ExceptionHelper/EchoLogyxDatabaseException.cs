using EchoLogyxErp.Accounting.Shared.ExceptionHelper;
using System.Net;
namespace Ids.Core.Shared
{
    [Serializable]
    public class EchoLogyxDatabaseException : EchoLogyxException
    {
        public EchoLogyxDatabaseException(string message)
           : base(message, (int)HttpStatusCode.InternalServerError)
        {
        }

        public EchoLogyxDatabaseException(string message, Exception innerException)
            : base(message, (int)HttpStatusCode.InternalServerError, innerException)
        {
        }
        /// <summary>
        /// Optional Constructor that takes input for a String Format
        /// </summary>
        /// <param name="format">A string to format</param>
        /// <param name="args">input arguments for formatting the string</param>
        public EchoLogyxDatabaseException(string format, params object[] args)
            : base(string.Format(format, args), (int)HttpStatusCode.InternalServerError)
        {
        }

        /// <summary>
        /// Optional Constructor that takes input for a String Format
        /// </summary>
        /// <param name="innerException"></param>
        /// <param name="format">A string to format</param>
        /// <param name="args">input arguments for formatting the string</param>
        public EchoLogyxDatabaseException(Exception innerException, string format, params object[] args)
            : base(string.Format(format, args), (int)HttpStatusCode.InternalServerError, innerException)
        {
        }
    }
}
