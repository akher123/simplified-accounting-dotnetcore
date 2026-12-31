using System.Collections.Generic;
using System.Data;
using System.Threading;
using System.Threading.Tasks;
using Dapper;
using EchoLogyxErp.Accounting.Data.Context;
using EchoLogyxErp.Accounting.Data.Entities;

namespace EchoLogyxErp.Accounting.Data.Repository
{
    public interface ISupplierRepository
    {
        Task<IEnumerable<Supplier>> GetSuppliersAsync(bool includeInactive = false, CancellationToken cancellationToken = default);

        Task<IEnumerable<Supplier>> GetSuppliersForCompanyAsync(long companyId, bool includeInactive = false, CancellationToken cancellationToken = default);

        Task<Supplier> GetSupplierByIdAsync(int supplierId, CancellationToken cancellationToken = default);

        Task<int> CreateSupplierAsync(Supplier supplier, long companyId, CancellationToken cancellationToken = default);

        Task<bool> UpdateSupplierAsync(Supplier supplier, CancellationToken cancellationToken = default);

        Task<bool> DeleteSupplierAsync(int supplierId, CancellationToken cancellationToken = default);
    }

    public class SupplierRepository : ISupplierRepository
    {
        private readonly IApplicationDbContext _dbContext;

        public SupplierRepository(IApplicationDbContext dbContext)
        {
            _dbContext = dbContext;
        }

        public async Task<IEnumerable<Supplier>> GetSuppliersAsync(bool includeInactive = false, CancellationToken cancellationToken = default)
        {
            var connection = await _dbContext.GetOpenConnectionAsync(cancellationToken);
            return await connection.QueryAsync<Supplier>(
                SupplierStoredProcedures.GetSuppliers,
                new { IncludeInactive = includeInactive },
                commandType: CommandType.StoredProcedure);
        }

        public async Task<IEnumerable<Supplier>> GetSuppliersForCompanyAsync(long companyId, bool includeInactive = false, CancellationToken cancellationToken = default)
        {
            var connection = await _dbContext.GetOpenConnectionAsync(cancellationToken);
            return await connection.QueryAsync<Supplier>(
                SupplierStoredProcedures.GetSuppliersForCompany,
                new { CompanyId = companyId, IncludeInactive = includeInactive },
                commandType: CommandType.StoredProcedure);
        }

        public async Task<Supplier> GetSupplierByIdAsync(int supplierId, CancellationToken cancellationToken = default)
        {
            var connection = await _dbContext.GetOpenConnectionAsync(cancellationToken);
            return await connection.QueryFirstOrDefaultAsync<Supplier>(
                SupplierStoredProcedures.GetSupplierById,
                new { SupplierID = supplierId },
                commandType: CommandType.StoredProcedure);
        }

        public async Task<int> CreateSupplierAsync(Supplier supplier, long companyId, CancellationToken cancellationToken = default)
        {
            var connection = await _dbContext.GetOpenConnectionAsync(cancellationToken);
            var parameters = new DynamicParameters();
            parameters.Add("@CompanyId", companyId);
            parameters.Add("@SupplierName", supplier.SupplierName);
            parameters.Add("@ContactPerson", supplier.ContactPerson);
            parameters.Add("@Phone", supplier.Phone);
            parameters.Add("@Email", supplier.Email);
            parameters.Add("@Address", supplier.Address);
            parameters.Add("@City", supplier.City);
            parameters.Add("@Country", supplier.Country);
            parameters.Add("@SupplierID", dbType: DbType.Int32, direction: ParameterDirection.Output);
            parameters.Add("@PayableAccountId", dbType: DbType.Int64, direction: ParameterDirection.Output);

            await connection.ExecuteAsync(
                SupplierStoredProcedures.CreateSupplier,
                parameters,
                commandType: CommandType.StoredProcedure);

            var payableAccountId = parameters.Get<long>("@PayableAccountId");
            if (payableAccountId > 0)
            {
                supplier.PayableAccountId = payableAccountId;
            }

            return parameters.Get<int>("@SupplierID");
        }

        public async Task<bool> UpdateSupplierAsync(Supplier supplier, CancellationToken cancellationToken = default)
        {
            var connection = await _dbContext.GetOpenConnectionAsync(cancellationToken);
            var parameters = new DynamicParameters();
            parameters.Add("@SupplierID", supplier.SupplierID);
            parameters.Add("@SupplierName", supplier.SupplierName);
            parameters.Add("@ContactPerson", supplier.ContactPerson);
            parameters.Add("@Phone", supplier.Phone);
            parameters.Add("@Email", supplier.Email);
            parameters.Add("@Address", supplier.Address);
            parameters.Add("@City", supplier.City);
            parameters.Add("@Country", supplier.Country);
            parameters.Add("@Success", dbType: DbType.Boolean, direction: ParameterDirection.Output);

            await connection.ExecuteAsync(
                SupplierStoredProcedures.UpdateSupplier,
                parameters,
                commandType: CommandType.StoredProcedure);

            return parameters.Get<bool>("@Success");
        }

        public async Task<bool> DeleteSupplierAsync(int supplierId, CancellationToken cancellationToken = default)
        {
            var connection = await _dbContext.GetOpenConnectionAsync(cancellationToken);
            var parameters = new DynamicParameters();
            parameters.Add("@SupplierID", supplierId);
            parameters.Add("@Success", dbType: DbType.Boolean, direction: ParameterDirection.Output);

            await connection.ExecuteAsync(
                SupplierStoredProcedures.DeleteSupplier,
                parameters,
                commandType: CommandType.StoredProcedure);

            return parameters.Get<bool>("@Success");
        }
    }
}