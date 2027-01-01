using System.Net.Http.Headers;
using System.Security.Claims;
using EchoLogyxErp.Accounting.Shared.Models;
using EchoLogyxErp.Accounting.WebAPI.Security;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Mvc.Testing;
using Microsoft.AspNetCore.TestHost;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.Logging;

namespace EchoLogyxErp.Accounting.WebAPI.Tests;

/// <summary>
/// The real API in memory, with no database behind it.
/// </summary>
public sealed class ApiFactory : WebApplicationFactory<Program>
{
    protected override void ConfigureWebHost(IWebHostBuilder builder)
    {
        builder.UseEnvironment("Testing");

        // No test may reach a real database: a missing role check has to fail the test, not change data.
        builder.UseSetting(
            "ConnectionStrings:DefaultConnection",
            "Server=tcp:no-database.invalid,1433;Database=None;User Id=none;Password=none;Connect Timeout=1");
        builder.UseSetting("Jwt:Key", "role-tests-signing-key-which-protects-nothing");

        // Allowed requests end in a database error on purpose, which would fill the test output.
        builder.ConfigureLogging(logging => logging.ClearProviders());

        // The real check reads the user from the database.
        builder.ConfigureTestServices(services => services.AddScoped<ISessionValidator, AcceptEverySession>());
    }

    private sealed class AcceptEverySession : ISessionValidator
    {
        public Task<bool> IsCurrentAsync(ClaimsPrincipal principal, CancellationToken cancellationToken) =>
            Task.FromResult(true);
    }
}

public static class ApiClients
{
    /// <summary>A client signed in as user 1 of company 1 with the given role.</summary>
    public static HttpClient CreateClientFor(this WebApplicationFactory<Program> factory, string roleCode)
    {
        string token = factory.Services.GetRequiredService<IJwtTokenService>().CreateToken(new PortalUser
        {
            UserId = 1,
            CompanyId = 1,
            UserName = "tester",
            RoleCode = roleCode,
        });

        HttpClient client = factory.CreateClient(new WebApplicationFactoryClientOptions
        {
            BaseAddress = new Uri("https://localhost"),
        });
        client.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue("Bearer", token);
        return client;
    }
}
