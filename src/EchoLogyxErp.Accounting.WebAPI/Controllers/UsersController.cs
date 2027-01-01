using EchoLogyxErp.Accounting.WebAPI.Security;
using Microsoft.AspNetCore.Authorization;

namespace EchoLogyxErp.Accounting.WebAPI.Controllers;

[Authorize(Roles = RoleGroups.Administrators)]
[Route(EchologyxRoutePrefix.Users)]
public class UsersController : BaseApiController<UsersController>
{
    private readonly IUserService userService;
    private readonly IRoleService roleService;

    public UsersController(IUserService userService, IRoleService roleService)
    {
        this.userService = userService;
        this.roleService = roleService;
    }

    [HttpGet("get-roles")]
    public async Task<ActionResult<ResponseMessage<List<Role>>>> GetRolesAsync([FromQuery] ListMasterDataRequest request,CancellationToken cancellationToken)
    {
        var roles = await roleService.GetRolesAsync(request.IncludeInactive, cancellationToken);
        return Ok(new ResponseMessage<List<Role>>
        {
            Result = roles.ToList()
        });
    }

    [HttpGet("get-users")]
    public async Task<ActionResult<ResponseMessage<List<AppUser>>>> GetUsersAsync([FromQuery] ListMasterDataRequest request,CancellationToken cancellationToken)
    {
        var users = await userService.GetUsersAsync(request.IncludeInactive, cancellationToken);

        return Ok(new ResponseMessage<List<AppUser>>{Result = users.ToList()});
    }

    [HttpGet("{id:long}", Name = "Users_GetById")]
    public async Task<ActionResult<ResponseMessage<AppUser>>> GetUserByIdAsync(long id, CancellationToken cancellationToken)
    {
        AppUser user = await userService.GetUserByIdAsync(id, cancellationToken);
        return Ok(new ResponseMessage<AppUser> { Result = user });
    }

    [HttpPost("create-user")]
    public async Task<ActionResult<ResponseMessage<long>>> CreateUserAsync([FromBody] CreateUserRequest request,CancellationToken cancellationToken)
    {
        long companyId = request.CompanyId > 0 ? request.CompanyId : LoggedInUser.CompanyId;

        var user = new AppUser
        {
            UserName = request.UserName.Trim(),
            DisplayName = request.DisplayName.Trim(),
            Email = request.Email?.Trim(),
            RoleId = request.RoleId,
            CompanyId = companyId,
            IsActive = request.IsActive,
            CreatedBy = LoggedInUser.UserId,
        };

        long id = await userService.CreateUserAsync(user, request.Password, cancellationToken);
        return Ok(new ResponseMessage<long> { Result = id });
    }

    [HttpPut("update-user/{id:long}")]
    public async Task<ActionResult<ResponseMessage<bool>>> UpdateUserAsync(long id,[FromBody] UpdateUserRequest request,CancellationToken cancellationToken)
    {
        var user = new AppUser
        {
            UserId = id,
            UserName = request.UserName.Trim(),
            DisplayName = request.DisplayName.Trim(),
            Email = request.Email?.Trim(),
            RoleId = request.RoleId,
            CompanyId = request.CompanyId,
            IsActive = request.IsActive,
            UpdatedBy = LoggedInUser.UserId,
        };

        bool updated = await userService.UpdateUserAsync(
            user,
            request.Password ?? string.Empty,
            request.ChangePassword,
            cancellationToken);

        if (!updated)
        {
            return NotFound(new ResponseMessage<bool> { ErrorMessage = "User not found." });
        }

        return Ok(new ResponseMessage<bool> { Result = true });
    }
}