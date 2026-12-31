using EchoLogyxErp.Accounting.Shared;
using EchoLogyxErp.Accounting.Shared.ExceptionHelper;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.Filters;
using System.Net;

namespace EchoLogyxErp.Accounting.WebAPI.Providers;

public class CustomExceptionFilter : IExceptionFilter
{
    public void OnException(ExceptionContext context)
    {
        if (context.ExceptionHandled)
        {
            return;
        }

        HttpStatusCode status = HttpStatusCode.InternalServerError;
        string message = context.Exception.Message;

        switch (context.Exception)
        {
            case EchoLogyxUnauthorizedException:
                status = HttpStatusCode.Unauthorized;
                break;
            case UnauthorizedAccessException:
                status = HttpStatusCode.Unauthorized;
                message = "Unauthorized access.";
                break;
            case NotImplementedException:
                status = HttpStatusCode.NotImplemented;
                message = "This operation is not implemented.";
                break;
            case EchoLogyxException echoEx:
                status = (HttpStatusCode)ResolveHttpStatusCode(echoEx.HResult, HttpStatusCode.InternalServerError);
                message = echoEx.Message;
                break;
            case ArgumentException:
                status = HttpStatusCode.BadRequest;
                break;
        }

        context.Result = new JsonResult(new ResponseMessage<bool>
        {
            ErrorMessage = message,
            StatusCode = (int)status,
        })
        {
            StatusCode = (int)status,
        };

        context.ExceptionHandled = true;
    }

    private static int ResolveHttpStatusCode(int hResult, HttpStatusCode fallback)
    {
        if (hResult >= 400 && hResult <= 599)
        {
            return hResult;
        }

        return (int)fallback;
    }
}