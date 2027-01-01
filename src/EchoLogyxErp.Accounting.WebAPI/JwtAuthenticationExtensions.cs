using System.Text;
using EchoLogyxErp.Accounting.WebAPI.Configuration;
using EchoLogyxErp.Accounting.WebAPI.Security;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.IdentityModel.Tokens;

namespace EchoLogyxErp.Accounting.WebAPI;

public static class JwtAuthenticationExtensions
{
    public const string SigningKeyEnvironmentVariable = "JWT_SIGNING_KEY";

    public static IServiceCollection AddJwtAuthentication(
        this IServiceCollection services,
        IConfiguration configuration)
    {
        IConfigurationSection jwtSection = configuration.GetSection(JwtSettings.SectionName);
        services.Configure<JwtSettings>(jwtSection);

        JwtSettings settings = jwtSection.Get<JwtSettings>() ?? new JwtSettings();

        if (string.IsNullOrWhiteSpace(settings.Key))
        {
            settings.Key = configuration[SigningKeyEnvironmentVariable]
                ?? Environment.GetEnvironmentVariable(SigningKeyEnvironmentVariable);
        }

        if (string.IsNullOrWhiteSpace(settings.Issuer))
        {
            settings.Issuer = "EchoLogyxErp.Accounting.WebAPI";
        }

        if (string.IsNullOrWhiteSpace(settings.Audience))
        {
            settings.Audience = "EchoLogyxErp.Accounting.Clients";
        }

        if (settings.ExpirationMinutes <= 0)
        {
            settings.ExpirationMinutes = 480;
        }

        if (string.IsNullOrWhiteSpace(settings.Key) || settings.Key.Length < 32)
        {
            throw new InvalidOperationException(
                $"Configure Jwt:Key (min 32 characters) in appsettings, User Secrets, or environment variable {SigningKeyEnvironmentVariable}.");
        }

        services.AddSingleton<IJwtTokenService, JwtTokenService>();
        services.AddScoped<ISessionValidator, SessionValidator>();

        services
            .AddAuthentication(options =>
            {
                options.DefaultAuthenticateScheme = JwtBearerDefaults.AuthenticationScheme;
                options.DefaultChallengeScheme = JwtBearerDefaults.AuthenticationScheme;
            })
            .AddJwtBearer(options =>
            {
                options.Events = new JwtBearerEvents
                {
                    OnTokenValidated = async context =>
                    {
                        var sessions = context.HttpContext.RequestServices.GetRequiredService<ISessionValidator>();
                        if (!await sessions.IsCurrentAsync(context.Principal!, context.HttpContext.RequestAborted))
                        {
                            context.Fail("The user was disabled or changed after signing in.");
                        }
                    },
                };
                options.TokenValidationParameters = new TokenValidationParameters
                {
                    ValidateIssuer = true,
                    ValidateAudience = true,
                    ValidateLifetime = true,
                    ValidateIssuerSigningKey = true,
                    ValidIssuer = settings.Issuer,
                    ValidAudience = settings.Audience,
                    IssuerSigningKey = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(settings.Key)),
                    ClockSkew = TimeSpan.FromMinutes(1),
                };
            });

        services.AddAuthorization();

        return services;
    }
}