using Microsoft.AspNetCore.Mvc.Filters;

namespace EchoLogyxErp.Accounting.WebAPI.Providers;

public interface IExceptionFilter : IFilterMetadata
{
    void OnException(ExceptionContext context);
}
