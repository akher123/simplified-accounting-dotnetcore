using EchoLogyxErp.Accounting.Shared.Constent;

namespace EchoLogyxErp.Accounting.WebAPI.Security;

/// <summary>
/// Comma-separated role lists for <c>[Authorize(Roles = ...)]</c>.
/// </summary>
public static class RoleGroups
{
    public const string Administrators = RoleCodes.SystemAdmin;

    public const string MaterialReceiveEditors = RoleCodes.BillPreparer + "," + RoleCodes.SystemAdmin;

    public const string VoucherEditors =
        RoleCodes.VoucherClerk + "," + RoleCodes.AccountManager + "," + RoleCodes.SystemAdmin;

    public const string BillPayers = RoleCodes.AccountManager + "," + RoleCodes.SystemAdmin;

    public const string SupplierBillViewers =
        RoleCodes.BillPreparer + "," + RoleCodes.AccountantExecutive + "," + RoleCodes.SystemAdmin;

    public const string SupplierBillPreparers = RoleCodes.BillPreparer + "," + RoleCodes.SystemAdmin;

    public const string SupplierBillVerifiers = RoleCodes.AccountantExecutive + "," + RoleCodes.SystemAdmin;

    // System admin is intentionally excluded: only a senior accountant may approve or reject vouchers.
    public const string VoucherApprovers = RoleCodes.AccountantSenior + "," + RoleCodes.SystemAdmin;
}
