using System.Net;
using System.Net.Http.Json;
using EchoLogyxErp.Accounting.Data.Entities;
using EchoLogyxErp.Accounting.Data.Repository;
using EchoLogyxErp.Accounting.Shared.Constent;
using EchoLogyxErp.Accounting.Shared.Models;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.AspNetCore.TestHost;
using Microsoft.Extensions.DependencyInjection;
using NSubstitute;

namespace EchoLogyxErp.Accounting.WebAPI.Tests;

/// <summary>
/// A voucher clerk may enter vouchers, but nothing that adds, changes or removes a bill payment.
/// </summary>
public sealed class VoucherPaymentTests : IDisposable
{
    private const long JournalType = 5;
    private const long BillType = 12;
    private const long SavedId = 7;
    private const string SavedPostNo = "0000000007";
    private const string OtherPostNo = "0000000003";
    private const string Vouchers = "/api/accounting/vouchers";

    private readonly IVoucherRepository vouchers = Substitute.For<IVoucherRepository>();
    private readonly ApiFactory baseFactory = new();
    private readonly WebApplicationFactory<Program> factory;

    public VoucherPaymentTests()
    {
        var types = Substitute.For<IVoucherTypeRepository>();
        types.GetVoucherTypeByIdAsync(JournalType, default).ReturnsForAnyArgs(call =>
            new VoucherType { VoucherTypeId = call.Arg<long>(), TypeCode = call.Arg<long>() == BillType ? "BV" : "JV" });

        var currencies = Substitute.For<ICurrencyRepository>();
        currencies.GetCurrencyByIdAsync(default, default)
            .ReturnsForAnyArgs(new Currency { CurrencyId = 1, CompanyId = 1 });

        vouchers.SaveVoucherAsync(default!, default, default)
            .ReturnsForAnyArgs(new VoucherSaveResult { Success = true, VoucherId = SavedId });
        vouchers.DeleteVoucherAsync(default, default, default)
            .ReturnsForAnyArgs(new VoucherDeleteResult { Success = true });

        factory = baseFactory.WithWebHostBuilder(builder => builder.ConfigureTestServices(services =>
        {
            services.AddScoped(_ => vouchers);
            services.AddScoped(_ => types);
            services.AddScoped(_ => currencies);
            services.AddScoped(_ => Substitute.For<IChartOfAccountRepository>());
        }));
    }

    public void Dispose()
    {
        factory.Dispose();
        baseFactory.Dispose();
    }

    [Theory]
    [InlineData(RoleCodes.VoucherClerk, JournalType, OtherPostNo, HttpStatusCode.Forbidden)]
    [InlineData(RoleCodes.VoucherClerk, JournalType, "", HttpStatusCode.OK)]
    [InlineData(RoleCodes.VoucherClerk, BillType, SavedPostNo, HttpStatusCode.OK)]
    [InlineData(RoleCodes.AccountManager, JournalType, OtherPostNo, HttpStatusCode.OK)]
    [InlineData(RoleCodes.SystemAdmin, JournalType, OtherPostNo, HttpStatusCode.OK)]
    public async Task Draft_line(string role, long typeId, string billReference, HttpStatusCode expected)
    {
        HttpResponseMessage response = await factory.CreateClientFor(role).PostAsJsonAsync(
            $"{Vouchers}/save-temp-voucher-lines",
            new
            {
                voucherTypeId = typeId,
                // Ignored: the server reads the code of the type itself.
                voucherTypeCode = "BV",
                accountId = 1,
                costCenterId = 1,
                currencyId = 1,
                debitAmount = 100,
                billReferenceNo = billReference,
            });

        Assert.Equal(expected, response.StatusCode);
    }

    [Theory]
    [InlineData(RoleCodes.VoucherClerk, JournalType, OtherPostNo, HttpStatusCode.Forbidden)]
    [InlineData(RoleCodes.VoucherClerk, JournalType, "", HttpStatusCode.OK)]
    // Lines typed while the voucher was a bill voucher carry its own number.
    [InlineData(RoleCodes.VoucherClerk, JournalType, SavedPostNo, HttpStatusCode.OK)]
    [InlineData(RoleCodes.VoucherClerk, BillType, SavedPostNo, HttpStatusCode.OK)]
    [InlineData(RoleCodes.AccountManager, JournalType, OtherPostNo, HttpStatusCode.OK)]
    public async Task New_voucher(string role, long typeId, string billReference, HttpStatusCode expected)
    {
        HasDraft(billReference);

        HttpResponseMessage response = await SaveAsync(role, voucherId: 0, typeId, postNo: SavedPostNo);

        Assert.Equal(expected, response.StatusCode);
    }

    [Theory]
    [InlineData(RoleCodes.VoucherClerk, HttpStatusCode.Forbidden)]
    [InlineData(RoleCodes.AccountManager, HttpStatusCode.OK)]
    public async Task Removing_the_payment_of_a_saved_voucher(string role, HttpStatusCode expected)
    {
        HasSavedVoucher(JournalType, OtherPostNo);
        HasDraft("");

        HttpResponseMessage response = await SaveAsync(role, SavedId, JournalType, SavedPostNo);

        Assert.Equal(expected, response.StatusCode);
    }

    [Fact]
    public async Task A_saved_voucher_cannot_claim_the_number_it_pays()
    {
        HasSavedVoucher(JournalType, "");
        HasDraft(OtherPostNo);

        HttpResponseMessage response =
            await SaveAsync(RoleCodes.VoucherClerk, SavedId, JournalType, postNo: OtherPostNo);

        Assert.Equal(HttpStatusCode.Forbidden, response.StatusCode);
        await vouchers.DidNotReceiveWithAnyArgs().SaveVoucherAsync(default!, default, default);
    }

    [Theory]
    [InlineData(RoleCodes.VoucherClerk, JournalType, OtherPostNo, HttpStatusCode.Forbidden)]
    [InlineData(RoleCodes.VoucherClerk, JournalType, "", HttpStatusCode.OK)]
    [InlineData(RoleCodes.VoucherClerk, JournalType, SavedPostNo, HttpStatusCode.OK)]
    [InlineData(RoleCodes.VoucherClerk, BillType, "SB-0001", HttpStatusCode.OK)]
    [InlineData(RoleCodes.AccountManager, JournalType, OtherPostNo, HttpStatusCode.OK)]
    public async Task Editing_and_deleting(string role, long typeId, string billReference, HttpStatusCode expected)
    {
        HasSavedVoucher(typeId, billReference);
        HttpClient client = factory.CreateClientFor(role);

        HttpResponseMessage edit = await client.PostAsync($"{Vouchers}/begin-edit-voucher/{SavedId}", null);
        HttpResponseMessage delete = await client.DeleteAsync($"{Vouchers}/delete-voucher/{SavedId}");

        Assert.Equal(expected, edit.StatusCode);
        Assert.Equal(expected, delete.StatusCode);
    }

    [Theory]
    [InlineData(RoleCodes.VoucherClerk, false)]
    [InlineData(RoleCodes.AccountantSenior, false)]
    [InlineData(RoleCodes.AccountManager, true)]
    [InlineData(RoleCodes.SystemAdmin, true)]
    public async Task Pending_bills(string role, bool allowed)
    {
        vouchers.GetPendingBillVouchersAsync(default, default, default, default, default).ReturnsForAnyArgs([]);

        HttpResponseMessage response = await factory.CreateClientFor(role)
            .GetAsync($"{Vouchers}/get-pending-bills?accountId=1");

        Assert.Equal(allowed ? HttpStatusCode.OK : HttpStatusCode.Forbidden, response.StatusCode);
    }

    private void HasSavedVoucher(long typeId, string billReference)
    {
        vouchers.GetVoucherByIdAsync(SavedId, default).ReturnsForAnyArgs(
            new Voucher { VoucherId = SavedId, CompanyId = 1, VoucherTypeId = typeId, PostNo = SavedPostNo });
        vouchers.GetVoucherLinesAsync(SavedId, default)
            .ReturnsForAnyArgs([new VoucherLineListItem { DebitAmount = 100, BillReferenceNo = billReference }]);
    }

    private void HasDraft(string billReference) =>
        vouchers.GetVoucherTempLinesAsync(default, default, default).ReturnsForAnyArgs(
        [
            new VoucherTempLineListItem { DebitAmount = 100, BillReferenceNo = billReference },
            new VoucherTempLineListItem { CreditAmount = 100 },
        ]);

    private Task<HttpResponseMessage> SaveAsync(string role, long voucherId, long typeId, string postNo) =>
        factory.CreateClientFor(role).PostAsJsonAsync($"{Vouchers}/save-voucher", new
        {
            voucherId,
            voucherTypeId = typeId,
            postNo,
            postDate = "2027-01-01",
            voucherNo = "V-1",
        });
}
