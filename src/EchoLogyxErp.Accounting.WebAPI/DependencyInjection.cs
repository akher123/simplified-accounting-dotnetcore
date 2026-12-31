using EchoLogyxErp.Accounting.WebAPI.Providers;
using EchoLogyxErp.Accounting.WebAPI.Reporting;
using Microsoft.AspNetCore.Mvc;

namespace EchoLogyxErp.Accounting.WebAPI;

public static class DependencyInjection
{
    public static IServiceCollection AddApiServices(this IServiceCollection services, IConfiguration configuration)
    {
        services.AddHttpContextAccessor();
        services.AddSingleton<IRdlcReportRenderer, RdlcReportRenderer>();

        services.Configure<ApiBehaviorOptions>(options =>
        {
            options.SuppressModelStateInvalidFilter = true;
        });

        services.AddControllers(options =>
        {
            options.Filters.Add<CustomExceptionFilter>();
            options.Filters.Add<ModelValidationAttribute>();
        })
        .AddControllersAsServices();

        return services;
    }
}