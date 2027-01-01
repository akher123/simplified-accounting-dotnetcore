namespace EchoLogyxErp.Accounting.WebAPI.Controllers;

[Route(EchologyxRoutePrefix.Suppliers)]
public class SuppliersController : BaseApiController<SuppliersController>
{
    private readonly ISupplierService supplierService;

    public SuppliersController(ISupplierService supplierService)
    {
        this.supplierService = supplierService;
    }

    [HttpGet("get-suppliers")]
    public async Task<ActionResult<ResponseMessage<List<Supplier>>>> GetSuppliersForCompanyAsync([FromQuery] ListMasterDataRequest request,CancellationToken cancellationToken)
    {
        var suppliers = await supplierService.GetSuppliersForCompanyAsync(LoggedInUser.CompanyId,request.IncludeInactive,cancellationToken);

        return Ok(new ResponseMessage<List<Supplier>>
        {
            Result = suppliers.ToList(),
        });
    }

    [HttpGet("get-supplier-by-id/{id:int}")]
    public async Task<ActionResult<ResponseMessage<Supplier>>> GetSupplierByIdAsync(int id, CancellationToken cancellationToken)
    {
        Supplier supplier = await supplierService.GetSupplierByIdAsync(id, LoggedInUser.CompanyId, cancellationToken);
        return Ok(new ResponseMessage<Supplier> { Result = supplier });
    }

    [Authorize(Roles = RoleGroups.Administrators)]
    [HttpPost("create-supplier")]
    public async Task<ActionResult<ResponseMessage<int>>> CreateSupplierAsync([FromBody] SupplierSaveRequest request,CancellationToken cancellationToken)
    {
        Supplier supplier = MapSupplier(request);
        int id = await supplierService.CreateSupplierAsync(supplier, LoggedInUser.CompanyId, cancellationToken);
        return Ok(new ResponseMessage<int> { Result = id });
    }

    [Authorize(Roles = RoleGroups.Administrators)]
    [HttpPut("update-supplier/{id:int}")]
    public async Task<ActionResult<ResponseMessage<bool>>> UpdateSupplierAsync(int id,[FromBody] SupplierSaveRequest request,CancellationToken cancellationToken)
    {
        Supplier supplier = MapSupplier(request);
        supplier.SupplierID = id;

        bool updated = await supplierService.UpdateSupplierAsync(supplier, LoggedInUser.CompanyId, cancellationToken);
        if (!updated)
        {
            return NotFound(new ResponseMessage<bool> { ErrorMessage = "Supplier not found." });
        }

        return Ok(new ResponseMessage<bool> { Result = true });
    }

    [Authorize(Roles = RoleGroups.Administrators)]
    [HttpDelete("delete-supplier/{id:int}")]
    public async Task<ActionResult<ResponseMessage<bool>>> DeleteSupplierAsync(int id, CancellationToken cancellationToken)
    {
        bool deleted = await supplierService.DeleteSupplierAsync(id, LoggedInUser.CompanyId, cancellationToken);
        if (!deleted)
        {
            return NotFound(new ResponseMessage<bool> { ErrorMessage = "Supplier not found." });
        }

        return Ok(new ResponseMessage<bool> { Result = true });
    }

    private static Supplier MapSupplier(SupplierSaveRequest request) => new()
    {
        SupplierID = request.SupplierId,
        SupplierName = request.SupplierName.Trim(),
        ContactPerson = request.ContactPerson?.Trim(),
        Phone = request.Phone?.Trim(),
        Email = request.Email?.Trim(),
        Address = request.Address?.Trim(),
        City = request.City?.Trim(),
        Country = request.Country?.Trim(),
        PayableAccountId = request.PayableAccountId,
        IsActive = request.IsActive,
    };
}