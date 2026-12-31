using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;

namespace EchoLogyxErp.Accounting.Service;

public static class DependencyInjection
{
    public static IServiceCollection AddApplicationServices(this IServiceCollection services, IConfiguration configuration)
    {
        services.AddScoped<ILoggedInUserService, LoggedInUserService>();
        services.AddScoped<ICompanyService, CompanyService>();
        services.AddScoped<IVoucherTypeService, VoucherTypeService>();
        services.AddScoped<ICostCenterGroupService, CostCenterGroupService>();
        services.AddScoped<ICostCenterService, CostCenterService>();
        services.AddScoped<IChartOfAccountService, ChartOfAccountService>();
        services.AddScoped<ICurrencyService, CurrencyService>();
        services.AddScoped<IPaymentModeService, PaymentModeService>();
        services.AddScoped<IVoucherTypePaymentModeService, VoucherTypePaymentModeService>();
        services.AddScoped<ISupplierService, SupplierService>();
        services.AddScoped<IRoleService, RoleService>();
        services.AddScoped<IUserService, UserService>();
        //services.AddScoped<IAuthService, AuthService>();
        services.AddScoped<IVoucherPostingService, VoucherPostingService>();
        services.AddScoped<IMaterialReceiveService, MaterialReceiveService>();
        services.AddScoped<ISupplierBillService, SupplierBillService>();
        services.AddScoped<ITrialBalanceReportService, TrialBalanceReportService>();
        services.AddScoped<IReportService, ReportService>();

        return services;
    }
}
