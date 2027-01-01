using EchoLogyxErp.Accounting.Shared;
using EchoLogyxErp.Accounting.Shared.ExceptionHelper;
using Microsoft.Data.SqlClient;
using Newtonsoft.Json;
using Newtonsoft.Json.Serialization;
using System.Net;

namespace EchoLogyxErp.Accounting.WebAPI.Providers;

public class ExceptionMiddleware
{
    private const string UnexpectedErrorMessage = "An unexpected error occurred.";
    private const string InUseMessage = "The record cannot be deleted because it is associated with another record.";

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
        catch (Exception ex) when (IsCancelledByCaller(context, ex))
        {
            // The browser left the page or replaced the request, so nobody is waiting for an answer.
            logger.LogDebug(ex, "Request cancelled by the caller: {Path}", context.Request.Path);

            if (!context.Response.HasStarted)
            {
                context.Response.StatusCode = StatusCodes.Status499ClientClosedRequest;
            }
        }
        catch (Exception ex)
        {
            var (statusCode, message) = Describe(ex);
            var level = statusCode >= 500 ? LogLevel.Error : LogLevel.Warning;
            logger.Log(level, ex, "Request failed with {StatusCode}: {Message}", statusCode, ex.Message);

            if (context.Response.HasStarted)
            {
                throw;
            }

            await WriteErrorAsync(context, statusCode, message);
        }
    }

    // SqlClient reports a cancelled command as a SqlException, not as an OperationCanceledException.
    private static bool IsCancelledByCaller(HttpContext context, Exception exception) =>
        context.RequestAborted.IsCancellationRequested && exception is OperationCanceledException or SqlException;

    private static (int StatusCode, string Message) Describe(Exception exception)
    {
        switch (exception)
        {
            case EchoLogyxUnauthorizedException unauthorized:
                return ((int)HttpStatusCode.Unauthorized, unauthorized.Message);
            case EchoLogyxException echoEx:
                return (ResolveHttpStatusCode(echoEx.HResult, HttpStatusCode.InternalServerError), echoEx.Message);
            // The services throw ArgumentException when a business rule is broken.
            case ArgumentException argument:
                return ((int)HttpStatusCode.BadRequest, WithoutParameterName(argument));
            case SqlException { Number: 547 }:
            case AggregateException { InnerException: SqlException { Number: 547 } }:
                return ((int)HttpStatusCode.Conflict, InUseMessage);
            case SqlException { Number: 2601 or 2627 }:
                return ((int)HttpStatusCode.Conflict, "A record with the same code or name already exists.");
            // RAISERROR with a text message: the stored procedures use it for business rules.
            case SqlException { Number: 50000 }:
                return ((int)HttpStatusCode.BadRequest, exception.Message);
            default:
                return ((int)HttpStatusCode.InternalServerError, UnexpectedErrorMessage);
        }
    }

    private static string WithoutParameterName(ArgumentException exception)
    {
        int suffix = exception.Message.LastIndexOf(" (Parameter '", StringComparison.Ordinal);
        return suffix < 0 ? exception.Message : exception.Message[..suffix];
    }

    private static Task WriteErrorAsync(HttpContext context, int statusCode, string message)
    {
        context.Response.ContentType = "application/json";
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
