using EchoLogyxErp.Accounting.Shared;
using EchoLogyxErp.Accounting.Shared.ExceptionHelper;
using Microsoft.Data.SqlClient;
using Newtonsoft.Json;
using Newtonsoft.Json.Serialization;
using System.Net;

namespace EchoLogyxErp.Accounting.WebAPI.Providers;

public class ExceptionMiddleware
{
    private readonly RequestDelegate next;
    private readonly ILogger<ExceptionMiddleware> logger;

    public ExceptionMiddleware(RequestDelegate next, ILogger<ExceptionMiddleware> logger)
    {
        this.next = next;
        this.logger = logger;
    }

    public async Task InvokeAsync(HttpContext context)
    {
        try
        {
            await next(context);
        }
        catch (Exception ex)
        {
            logger.LogError(ex, "Unhandled exception: {Message}", ex.Message);
            await HandleExceptionAsync(context, ex);
        }
    }

    private static Task HandleExceptionAsync(HttpContext context, Exception exception)
    {
        context.Response.ContentType = "application/json";
        int statusCode = (int)HttpStatusCode.InternalServerError;
        string message = "An unexpected error occurred.";

        switch (exception)
        {
            case EchoLogyxUnauthorizedException unauthorized:
                statusCode = (int)HttpStatusCode.Unauthorized;
                message = unauthorized.Message;
                break;
            case EchoLogyxException echoEx:
                statusCode = ResolveHttpStatusCode(echoEx.HResult, HttpStatusCode.InternalServerError);
                message = echoEx.Message;
                break;
            case SqlException sql when sql.Number == 547:
                statusCode = (int)HttpStatusCode.Conflict;
                message = "The record cannot be deleted because it is associated with another record.";
                break;
            case SqlException { Number: 2601 or 2627 }:
                statusCode = (int)HttpStatusCode.Conflict;
                message = "A record with the same code or name already exists.";
                break;
            // RAISERROR with a text message: the stored procedures use it for business rules.
            case SqlException { Number: 50000 }:
                statusCode = (int)HttpStatusCode.BadRequest;
                message = exception.Message;
                break;
            case AggregateException aggregate when aggregate.InnerException is SqlException innerSql && innerSql.Number == 547:
                statusCode = (int)HttpStatusCode.Conflict;
                message = "The record cannot be deleted because it is associated with another record.";
                break;
            default:
                message = exception.Message;
                break;
        }

        context.Response.StatusCode = statusCode;

        var response = new ResponseMessage<string>
        {
            StatusCode = statusCode,
            ErrorMessage = message,
        };

        string json = JsonConvert.SerializeObject(
            response,
            new JsonSerializerSettings { ContractResolver = new CamelCasePropertyNamesContractResolver() });

        return context.Response.WriteAsync(json);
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