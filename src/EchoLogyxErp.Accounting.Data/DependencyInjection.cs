using EchoLogyxErp.Accounting.Data.Context;
using EchoLogyxErp.Accounting.Data.Repository;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;

namespace EchoLogyxErp.Accounting.Data;

public static class DependencyInjection
{
    public static IServiceCollection AddDataServices(this IServiceCollection services, IConfiguration configuration)
    {
        var connectionString = configuration.GetConnectionString("DefaultConnection")?? throw new InvalidOperationException("Database connection string not found.");

        services.AddScoped<IApplicationDbContext>(provider =>{return new ApplicationDbContext(connectionString);});

        services.AddScoped<ICompanyRepository, CompanyRepository>();
        services.AddScoped<IVoucherTypeRepository, VoucherTypeRepository>();
        services.AddScoped<ICostCenterGroupRepository, CostCenterGroupRepository>();
        services.AddScoped<ICostCenterRepository, CostCenterRepository>();
        services.AddScoped<IChartOfAccountRepository, ChartOfAccountRepository>();
        services.AddScoped<ICurrencyRepository, CurrencyRepository>();
        services.AddScoped<IPaymentModeRepository, PaymentModeRepository>();
        services.AddScoped<IVoucherTypePaymentModeRepository, VoucherTypePaymentModeRepository>();
        services.AddScoped<ISupplierRepository, SupplierRepository>();
        services.AddScoped<IRoleRepository, RoleRepository>();
        services.AddScoped<IUserRepository, UserRepository>();
        services.AddScoped<IVoucherRepository, VoucherRepository>();
        services.AddScoped<IMaterialReceiveRepository, MaterialReceiveRepository>();
        services.AddScoped<ISupplierBillRepository, SupplierBillRepository>();
        services.AddScoped<ITrialBalanceReportRepository, TrialBalanceReportRepository>();
        services.AddScoped<IReportRepository, ReportRepository>();

        return services;
    }
}
