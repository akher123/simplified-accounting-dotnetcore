using EchoLogyxErp.Accounting.Shared.ExceptionHelper;
using Microsoft.AspNetCore.Mvc.Filters;
using System.Net;

namespace EchoLogyxErp.Accounting.WebAPI.Providers;

public class CustomExceptionFilter : IExceptionFilter
{
    public void OnException(ExceptionContext context)
    {
        HttpStatusCode status = HttpStatusCode.InternalServerError;
        string message = string.Empty;

        Type exceptionType = context.Exception.GetType();
        if (exceptionType == typeof(UnauthorizedAccessException))
        {
            message = "Unauthorized Access";
            status = HttpStatusCode.Unauthorized;
        }
        else if (exceptionType == typeof(NotImplementedException))
        {
            message = "A server error occurred.";
            status = HttpStatusCode.NotImplemented;
        }
        else if (exceptionType == typeof(EchoLogyxException))
        {
            message = context.Exception.ToString();
            status = HttpStatusCode.InternalServerError;
        }
        else
        {
            message = context.Exception.Message;
            status = HttpStatusCode.NotFound;
        }
        context.ExceptionHandled = true;

        HttpResponse response = context.HttpContext.Response;
        response.StatusCode = (int)status;
        response.ContentType = "application/json";
        string err = message + " " + context.Exception.StackTrace;
        response.WriteAsync(err);
    }
}
