using EchoLogyxErp.Accounting.WebAPI.Providers;
using System.Reflection;

namespace EchoLogyxErp.Accounting.WebAPI;
public static class DependencyInjection
{
    public static IServiceCollection AddApiServices(this IServiceCollection services, IConfiguration configuration)
    {

        services.AddMvcCore(o => { o.Filters.Add<CustomExceptionFilter>(); })
            .AddApplicationPart(Assembly.Load(new AssemblyName("EchoLogyxErp.Accounting.WebAPI")))
            .AddControllersAsServices();

        return services;
    }
}
