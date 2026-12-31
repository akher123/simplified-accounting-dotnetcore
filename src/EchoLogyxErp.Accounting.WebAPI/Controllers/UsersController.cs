using EchoLogyxErp.Accounting.Data.Entities;
using EchoLogyxErp.Accounting.Service.Services;
using EchoLogyxErp.Accounting.Shared;
using EchoLogyxErp.Accounting.WebAPI.Models.Requests.MasterData;
using Microsoft.AspNetCore.Mvc;

namespace EchoLogyxErp.Accounting.WebAPI.Controllers;

[ApiController]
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

    [HttpGet("roles")]
    public async Task<ActionResult<ResponseMessage<List<Role>>>> GetRoles(
        [FromQuery] ListMasterDataRequest request,
        CancellationToken cancellationToken)
    {
        var roles = await roleService.GetRolesAsync(request.IncludeInactive, cancellationToken);
        var list = roles.ToList();
        return Ok(new ResponseMessage<List<Role>>
        {
            Result = list,
            Total = list.Count,
        });
    }

    [HttpGet("list")]
    public async Task<ActionResult<ResponseMessage<List<AppUser>>>> GetUsers(
        [FromQuery] ListMasterDataRequest request,
        CancellationToken cancellationToken)
    {
        var users = await userService.GetUsersAsync(request.IncludeInactive, cancellationToken);
        var list = users.ToList();
        return Ok(new ResponseMessage<List<AppUser>>
        {
            Result = list,
            Total = list.Count,
        });
    }

    [HttpGet("{id:long}")]
    public async Task<ActionResult<ResponseMessage<AppUser>>> GetById(long id, CancellationToken cancellationToken)
    {
        AppUser user = await userService.GetUserByIdAsync(id, cancellationToken);
        return Ok(new ResponseMessage<AppUser> { Result = user });
    }

    [HttpPost]
    public async Task<ActionResult<ResponseMessage<long>>> Create(
        [FromBody] CreateUserRequest request,
        CancellationToken cancellationToken)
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

    [HttpPut("{id:long}")]
    public async Task<ActionResult<ResponseMessage<bool>>> Update(
        long id,
        [FromBody] UpdateUserRequest request,
        CancellationToken cancellationToken)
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
            request.Password,
            request.ChangePassword,
            cancellationToken);

        if (!updated)
        {
            return NotFound(new ResponseMessage<bool> { ErrorMessage = "User not found." });
        }

        return Ok(new ResponseMessage<bool> { Result = true });
    }
}