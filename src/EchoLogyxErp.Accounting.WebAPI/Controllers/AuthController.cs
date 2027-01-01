using EchoLogyxErp.Accounting.WebAPI.Configuration;
using EchoLogyxErp.Accounting.WebAPI.Models.Requests.Auth;
using EchoLogyxErp.Accounting.WebAPI.Models.Responses;
using Microsoft.Extensions.Options;
using Microsoft.AspNetCore.RateLimiting;
using EchoLogyxErp.Accounting.Shared.Constent;

namespace EchoLogyxErp.Accounting.WebAPI.Controllers;

[Route(EchologyxRoutePrefix.Auth)]
public class AuthController : ControllerBase
{
    private readonly IAuthService authService;
    private readonly IJwtTokenService jwtTokenService;
    private readonly JwtSettings jwtSettings;

    public AuthController(IAuthService authService,IJwtTokenService jwtTokenService,IOptions<JwtSettings> jwtOptions)
    {
        this.authService = authService;
        this.jwtTokenService = jwtTokenService;
        jwtSettings = jwtOptions.Value;
    }

    [Authorize]
    [EnableRateLimiting("password")]
    [HttpPost("change-password")]
    public async Task<ActionResult<ResponseMessage<bool>>> ChangePasswordAsync([FromBody] ChangePasswordRequest request, CancellationToken cancellationToken = default)
    {
        long userId = long.Parse(User.FindFirst(ApplicationConstants.UserID)!.Value);
        await authService.ChangePasswordAsync(userId, request.CurrentPassword, request.NewPassword, cancellationToken);
        return Ok(new ResponseMessage<bool> { Result = true });
    }

    [AllowAnonymous]
    [EnableRateLimiting("password")]
    [HttpPost("login")]
    public async Task<ActionResult<ResponseMessage<LoginResponse>>> LoginAsync([FromBody] LoginRequest request,CancellationToken cancellationToken = default)
    {
        AuthResult authResult = await authService.TryLoginAsync(request.UserName, request.Password,cancellationToken);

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