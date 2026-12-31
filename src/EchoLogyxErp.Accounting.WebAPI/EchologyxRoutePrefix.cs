using EchoLogyxErp.Accounting.Shared.Constent;

namespace EchoLogyxErp.Accounting.WebAPI;

public static class EchologyxRoutePrefix
{
    private const string AccountingApiBase = ApiRoutePrefix.RoutePrefixBase + "accounting/";

    public const string Auth = AccountingApiBase + "auth";
    public const string Companies = AccountingApiBase + "companies";
    public const string Suppliers = AccountingApiBase + "suppliers";
    public const string SupplierBills = AccountingApiBase + "supplier-bills";
    public const string MaterialReceives = AccountingApiBase + "material-receives";
    public const string Vouchers = AccountingApiBase + "vouchers";
    public const string Reports = AccountingApiBase + "reports";
    public const string ChartOfAccounts = AccountingApiBase + "chart-of-accounts";
    public const string CostCenters = AccountingApiBase + "cost-centers";
    public const string CostCenterGroups = AccountingApiBase + "cost-center-groups";
    public const string Currencies = AccountingApiBase + "currencies";
    public const string PaymentModes = AccountingApiBase + "payment-modes";
    public const string VoucherTypes = AccountingApiBase + "voucher-types";
    public const string VoucherTypePaymentModes = AccountingApiBase + "voucher-type-payment-modes";
    public const string Users = AccountingApiBase + "users";
}