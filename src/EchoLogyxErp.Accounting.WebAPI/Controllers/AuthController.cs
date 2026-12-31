using EchoLogyxErp.Accounting.Service.Services;
using EchoLogyxErp.Accounting.Shared;
using EchoLogyxErp.Accounting.WebAPI.Configuration;
using EchoLogyxErp.Accounting.WebAPI.Models.Requests.Auth;
using EchoLogyxErp.Accounting.WebAPI.Models.Responses;
using EchoLogyxErp.Accounting.WebAPI.Security;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Extensions.Options;

namespace EchoLogyxErp.Accounting.WebAPI.Controllers;

[ApiController]
[Route(EchologyxRoutePrefix.Auth)]
[AllowAnonymous]
public class AuthController : ControllerBase
{
    private readonly IAuthService authService;
    private readonly IJwtTokenService jwtTokenService;
    private readonly JwtSettings jwtSettings;

    public AuthController(
        IAuthService authService,
        IJwtTokenService jwtTokenService,
        IOptions<JwtSettings> jwtOptions)
    {
        this.authService = authService;
        this.jwtTokenService = jwtTokenService;
        jwtSettings = jwtOptions.Value;
    }

    [HttpPost("login")]
    public async Task<ActionResult<ResponseMessage<LoginResponse>>> Login(
        [FromBody] LoginRequest request,
        CancellationToken cancellationToken = default)
    {
        AuthResult authResult = await authService.TryLoginAsync(
            request.UserName,
            request.Password,
            cancellationToken);

        if (!authResult.Success)
        {
            return Unauthorized(new ResponseMessage<LoginResponse>
            {
                ErrorMessage = authResult.ErrorMessage,
            });
        }

        string token = jwtTokenService.CreateToken(authResult.User);

        return Ok(new ResponseMessage<LoginResponse>
        {
            Result = new LoginResponse
            {
                AccessToken = token,
                ExpiresInMinutes = jwtSettings.ExpirationMinutes,
                User = authResult.User,
            },
        });
    }
}