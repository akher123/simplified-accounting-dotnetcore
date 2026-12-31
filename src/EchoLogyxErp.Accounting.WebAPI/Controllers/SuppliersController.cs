using EchoLogyxErp.Accounting.Data.Entities;
using EchoLogyxErp.Accounting.Service.Services;
using EchoLogyxErp.Accounting.Shared;
using EchoLogyxErp.Accounting.WebAPI.Models.Requests.MasterData;
using Microsoft.AspNetCore.Mvc;

namespace EchoLogyxErp.Accounting.WebAPI.Controllers;

[ApiController]
[Route(EchologyxRoutePrefix.Suppliers)]
public class SuppliersController : BaseApiController<SuppliersController>
{
    private readonly ISupplierService supplierService;

    public SuppliersController(ISupplierService supplierService)
    {
        this.supplierService = supplierService;
    }

    [HttpGet("list")]
    public async Task<ActionResult<ResponseMessage<List<Supplier>>>> GetSuppliers(
        [FromQuery] ListMasterDataRequest request,
        CancellationToken cancellationToken)
    {
        var suppliers = await supplierService.GetSuppliersForCompanyAsync(
            LoggedInUser.CompanyId,
            request.IncludeInactive,
            cancellationToken);

        var list = suppliers.ToList();
        return Ok(new ResponseMessage<List<Supplier>>
        {
            Result = list,
            Total = list.Count,
        });
    }

    [HttpGet("{id:int}")]
    public async Task<ActionResult<ResponseMessage<Supplier>>> GetById(int id, CancellationToken cancellationToken)
    {
        Supplier supplier = await supplierService.GetSupplierByIdAsync(id, cancellationToken);
        return Ok(new ResponseMessage<Supplier> { Result = supplier });
    }

    [HttpPost]
    public async Task<ActionResult<ResponseMessage<int>>> Create(
        [FromBody] SupplierSaveRequest request,
        CancellationToken cancellationToken)
    {
        Supplier supplier = MapSupplier(request);
        int id = await supplierService.CreateSupplierAsync(supplier, LoggedInUser.CompanyId, cancellationToken);
        return Ok(new ResponseMessage<int> { Result = id });
    }

    [HttpPut("{id:int}")]
    public async Task<ActionResult<ResponseMessage<bool>>> Update(
        int id,
        [FromBody] SupplierSaveRequest request,
        CancellationToken cancellationToken)
    {
        Supplier supplier = MapSupplier(request);
        supplier.SupplierID = id;

        bool updated = await supplierService.UpdateSupplierAsync(supplier, cancellationToken);
        if (!updated)
        {
            return NotFound(new ResponseMessage<bool> { ErrorMessage = "Supplier not found." });
        }

        return Ok(new ResponseMessage<bool> { Result = true });
    }

    [HttpDelete("{id:int}")]
    public async Task<ActionResult<ResponseMessage<bool>>> Delete(int id, CancellationToken cancellationToken)
    {
        bool deleted = await supplierService.DeleteSupplierAsync(id, cancellationToken);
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