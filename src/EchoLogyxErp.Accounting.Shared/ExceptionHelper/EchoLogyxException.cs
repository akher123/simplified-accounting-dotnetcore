using System;
using System.Collections.Generic;
using System.Text;

namespace EchoLogyxErp.Accounting.Shared.ExceptionHelper
{

    [Serializable]
    public class EchoLogyxException : Exception
    {
        public EchoLogyxException(string message, int errorCode): base(message)
        {
            HResult = errorCode; 
        }

        public EchoLogyxException(string message, int errorCode, Exception innerException)
            : base(message, innerException)
        {
            HResult = errorCode;
        }
    }
}
