using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using EchoLogyxErp.Accounting.Shared.Constent;
using EchoLogyxErp.Accounting.Shared.Models;
using EchoLogyxErp.Accounting.WebAPI.Configuration;
using Microsoft.Extensions.Options;
using Microsoft.IdentityModel.Tokens;

namespace EchoLogyxErp.Accounting.WebAPI.Security;

public class JwtTokenService : IJwtTokenService
{
    private readonly JwtSettings jwtSettings;

    public JwtTokenService(IOptions<JwtSettings> jwtOptions)
    {
        jwtSettings = jwtOptions.Value;
    }

    public string CreateToken(PortalUser user)
    {
        byte[] keyBytes = Encoding.UTF8.GetBytes(jwtSettings.Key);
        var signingKey = new SymmetricSecurityKey(keyBytes);
        var credentials = new SigningCredentials(signingKey, SecurityAlgorithms.HmacSha256);

        var claims = new List<Claim>
        {
            new(ApplicationConstants.UserID, user.UserId.ToString()),
            new(ApplicationConstants.CompanyId, user.CompanyId.ToString()),
            new(ClaimTypes.Name, user.UserName),
            new(ClaimTypes.NameIdentifier, user.UserId.ToString()),
        };

        if (!string.IsNullOrWhiteSpace(user.RoleCode))
        {
            claims.Add(new Claim(ClaimTypes.Role, user.RoleCode));
        }

        var token = new JwtSecurityToken(
            issuer: jwtSettings.Issuer,
            audience: jwtSettings.Audience,
            claims: claims,
            expires: DateTime.UtcNow.AddMinutes(jwtSettings.ExpirationMinutes),
            signingCredentials: credentials);

        return new JwtSecurityTokenHandler().WriteToken(token);
    }
}