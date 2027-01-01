using System.Net;
using System.Text;
using System.Text.RegularExpressions;
using EchoLogyxErp.Accounting.Shared.Constent;
using Microsoft.AspNetCore.Mvc.Controllers;
using Microsoft.AspNetCore.Routing;
using Microsoft.Extensions.DependencyInjection;

namespace EchoLogyxErp.Accounting.WebAPI.Tests;

public class RoleAccessTests(ApiFactory factory) : IClassFixture<ApiFactory>
{
    private static readonly string[] AllRoles =
    [
        RoleCodes.SystemAdmin,
        RoleCodes.BillPreparer,
        RoleCodes.AccountantExecutive,
        RoleCodes.VoucherClerk,
        RoleCodes.AccountantSenior,
        RoleCodes.AccountManager,
    ];

    private static readonly string[] Admin = [RoleCodes.SystemAdmin];
    private static readonly string[] MaterialReceive = [RoleCodes.BillPreparer, RoleCodes.SystemAdmin];
    private static readonly string[] VoucherEntry =
        [RoleCodes.VoucherClerk, RoleCodes.AccountManager, RoleCodes.SystemAdmin];
    private static readonly string[] Approval = [RoleCodes.AccountantSenior, RoleCodes.SystemAdmin];

    // Sign-in changes no data, and supplier bills had their role checks before these tests.
    private static readonly string[] NotListed = ["Auth", "SupplierBills"];

    private static readonly (string Method, string Route, string[] Roles)[] WriteActions =
    [
        ("POST", "companies/create-company", Admin),
        ("PUT", "companies/update-company/{id:long}", Admin),
        ("DELETE", "companies/delete-company/{id:long}", Admin),

        ("POST", "suppliers/create-supplier", Admin),
        ("PUT", "suppliers/update-supplier/{id:int}", Admin),
        ("DELETE", "suppliers/delete-supplier/{id:int}", Admin),

        ("POST", "chart-of-accounts/create", Admin),
        ("PUT", "chart-of-accounts/update", Admin),
        ("DELETE", "chart-of-accounts/delete/{accountId:long}", Admin),

        ("POST", "currencies/create-currency", Admin),
        ("PUT", "currencies/update-currency/{id:long}", Admin),
        ("DELETE", "currencies/delete-currency/{id:long}", Admin),

        ("POST", "voucher-types/create", Admin),
        ("PUT", "voucher-types/update-voucher-type/{id:long}", Admin),
        ("DELETE", "voucher-types/delete-voucher-type/{id:long}", Admin),

        ("POST", "payment-modes/create-payment-mode", Admin),
        ("PUT", "payment-modes/update-payment-mode/{id:long}", Admin),
        ("DELETE", "payment-modes/delete-payment-mode/{id:long}", Admin),

        ("PUT", "voucher-type-payment-modes/set-mapped-modes", Admin),
        ("DELETE", "voucher-type-payment-modes/delete/{id:long}", Admin),

        ("POST", "cost-centers/create-cost-center", Admin),
        ("PUT", "cost-centers/update-cost-center/{id:long}", Admin),
        ("DELETE", "cost-centers/delete-cost-center/{id:long}", Admin),

        ("POST", "cost-center-groups/create-cost-center-group", Admin),
        ("PUT", "cost-center-groups/update-cost-center-group/{id:long}", Admin),
        ("DELETE", "cost-center-groups/delete-cost-center-group/{id:long}", Admin),

        ("POST", "users/create-user", Admin),
        ("PUT", "users/update-user/{id:long}", Admin),

        ("POST", "material-receives/save-temp-lines", MaterialReceive),
        ("DELETE", "material-receives/delete-mrr-temp-lines/{tempLineId:long}", MaterialReceive),
        ("POST", "material-receives/clear-mrr-temp-lines", MaterialReceive),
        ("POST", "material-receives/begin-edit/{id:long}", MaterialReceive),
        ("POST", "material-receives/save-material-receive", MaterialReceive),
        ("DELETE", "material-receives/delete-material-receive/{id:long}", MaterialReceive),

        // Lines that pay a bill are limited further: see VoucherPaymentTests.
        ("POST", "vouchers/save-temp-voucher-lines", VoucherEntry),
        ("DELETE", "vouchers/delete-voucher-temp-lines/{tempLineId:long}", VoucherEntry),
        ("POST", "vouchers/clear-temp-lines", VoucherEntry),
        ("POST", "vouchers/begin-edit-voucher/{id:long}", VoucherEntry),
        ("POST", "vouchers/save-voucher", VoucherEntry),
        ("DELETE", "vouchers/delete-voucher/{id:long}", VoucherEntry),
        ("POST", "vouchers/approve-voucher/{id:long}", Approval),
        ("POST", "vouchers/reject-voucher/{id:long}", Approval),
    ];

    public static TheoryData<string, string, string> Refused() => Cases(allowed: false);

    public static TheoryData<string, string, string> Allowed() => Cases(allowed: true);

    private static TheoryData<string, string, string> Cases(bool allowed)
    {
        var cases = new TheoryData<string, string, string>();
        foreach (var action in WriteActions)
        {
            foreach (string role in AllRoles.Where(role => action.Roles.Contains(role) == allowed))
            {
                cases.Add(action.Method, action.Route, role);
            }
        }

        return cases;
    }

    [Theory]
    [MemberData(nameof(Refused))]
    public async Task Refuses_other_roles(string method, string route, string role)
    {
        HttpResponseMessage response = await SendAsync(method, route, role);

        Assert.Equal(HttpStatusCode.Forbidden, response.StatusCode);
    }

    [Theory]
    [MemberData(nameof(Allowed))]
    public async Task Lets_its_own_roles_through(string method, string route, string role)
    {
        HttpResponseMessage response = await SendAsync(method, route, role);

        // Whatever happens next (there is no database), the role check was passed.
        Assert.NotEqual(HttpStatusCode.Unauthorized, response.StatusCode);
        Assert.NotEqual(HttpStatusCode.Forbidden, response.StatusCode);
        Assert.NotEqual(HttpStatusCode.NotFound, response.StatusCode);
        Assert.NotEqual(HttpStatusCode.MethodNotAllowed, response.StatusCode);
    }

    [Fact]
    public void Lists_every_action_that_changes_data()
    {
        IEnumerable<string> actual =
            from endpoint in factory.Services.GetRequiredService<EndpointDataSource>().Endpoints.OfType<RouteEndpoint>()
            let controller = endpoint.Metadata.GetMetadata<ControllerActionDescriptor>()
            where controller is not null && !NotListed.Contains(controller.ControllerName)
            from method in endpoint.Metadata.GetMetadata<HttpMethodMetadata>()?.HttpMethods ?? []
            where method != "GET"
            select $"{method} {endpoint.RoutePattern.RawText}";

        IEnumerable<string> listed = WriteActions.Select(action => $"{action.Method} api/accounting/{action.Route}");

        Assert.Equal(listed.Order(), actual.Order());
    }

    [Fact]
    public async Task Refuses_a_request_without_a_token()
    {
        HttpClient client = factory.CreateClient();

        HttpResponseMessage response = await client.DeleteAsync("https://localhost/api/accounting/companies/delete-company/1");

        Assert.Equal(HttpStatusCode.Unauthorized, response.StatusCode);
    }

    private async Task<HttpResponseMessage> SendAsync(string method, string route, string role)
    {
        string url = "/api/accounting/" + Regex.Replace(route, @"\{[^}]+\}", "1");
        using var request = new HttpRequestMessage(new HttpMethod(method), url);
        if (method != "DELETE")
        {
            request.Content = new StringContent("{}", Encoding.UTF8, "application/json");
        }

        return await factory.CreateClientFor(role).SendAsync(request);
    }
}
