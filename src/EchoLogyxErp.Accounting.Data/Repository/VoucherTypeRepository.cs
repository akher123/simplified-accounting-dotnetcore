using System.Collections.Generic;
using System.Data;
using System.Threading;
using System.Threading.Tasks;
using Dapper;
using EchoLogyxErp.Accounting.Data.Context;
using EchoLogyxErp.Accounting.Data.Entities;

namespace EchoLogyxErp.Accounting.Data.Repository
{
    public interface IVoucherTypeRepository
    {
        Task<IEnumerable<VoucherType>> GetVoucherTypesAsync(CancellationToken cancellationToken = default);

        Task<VoucherType> GetVoucherTypeByIdAsync(long voucherTypeId, CancellationToken cancellationToken = default);

        Task<long> CreateVoucherTypeAsync(VoucherType voucherType, CancellationToken cancellationToken = default);

        Task<bool> UpdateVoucherTypeAsync(VoucherType voucherType, CancellationToken cancellationToken = default);

        Task<bool> DeleteVoucherTypeAsync(long voucherTypeId, CancellationToken cancellationToken = default);
    }

    public class VoucherTypeRepository : IVoucherTypeRepository
    {
        private readonly IApplicationDbContext _dbContext;

        public VoucherTypeRepository(IApplicationDbContext dbContext)
        {
            _dbContext = dbContext;
        }

        public async Task<IEnumerable<VoucherType>> GetVoucherTypesAsync(CancellationToken cancellationToken = default)
        {
            var connection = await _dbContext.GetOpenConnectionAsync(cancellationToken);
            return await connection.QueryAsync<VoucherType>(
                VoucherTypeStoredProcedures.GetVoucherTypes,
                commandType: CommandType.StoredProcedure);
        }

        public async Task<VoucherType> GetVoucherTypeByIdAsync(long voucherTypeId, CancellationToken cancellationToken = default)
        {
            var connection = await _dbContext.GetOpenConnectionAsync(cancellationToken);
            return await connection.QueryFirstOrDefaultAsync<VoucherType>(
                VoucherTypeStoredProcedures.GetVoucherTypeById,
                new { VoucherTypeId = voucherTypeId },
                commandType: CommandType.StoredProcedure);
        }

        public async Task<long> CreateVoucherTypeAsync(VoucherType voucherType, CancellationToken cancellationToken = default)
        {
            var connection = await _dbContext.GetOpenConnectionAsync(cancellationToken);
            var parameters = new DynamicParameters();
            parameters.Add("@TypeCode", voucherType.TypeCode);
            parameters.Add("@TypeName", voucherType.TypeName);
            parameters.Add("@Remarks", voucherType.Remarks);
            parameters.Add("@VoucherTypeId", dbType: DbType.Int64, direction: ParameterDirection.Output);

            await connection.ExecuteAsync(
                VoucherTypeStoredProcedures.CreateVoucherType,
                parameters,
                commandType: CommandType.StoredProcedure);

            return parameters.Get<long>("@VoucherTypeId");
        }

        public async Task<bool> UpdateVoucherTypeAsync(VoucherType voucherType, CancellationToken cancellationToken = default)
        {
            var connection = await _dbContext.GetOpenConnectionAsync(cancellationToken);
            var parameters = new DynamicParameters();
            parameters.Add("@VoucherTypeId", voucherType.VoucherTypeId);
            parameters.Add("@TypeCode", voucherType.TypeCode);
            parameters.Add("@TypeName", voucherType.TypeName);
            parameters.Add("@Remarks", voucherType.Remarks);
            parameters.Add("@Success", dbType: DbType.Boolean, direction: ParameterDirection.Output);

            await connection.ExecuteAsync(
                VoucherTypeStoredProcedures.UpdateVoucherType,
                parameters,
                commandType: CommandType.StoredProcedure);

            return parameters.Get<bool>("@Success");
        }

        public async Task<bool> DeleteVoucherTypeAsync(long voucherTypeId, CancellationToken cancellationToken = default)
        {
            var connection = await _dbContext.GetOpenConnectionAsync(cancellationToken);
            var parameters = new DynamicParameters();
            parameters.Add("@VoucherTypeId", voucherTypeId);
            parameters.Add("@Success", dbType: DbType.Boolean, direction: ParameterDirection.Output);

            await connection.ExecuteAsync(
                VoucherTypeStoredProcedures.DeleteVoucherType,
                parameters,
                commandType: CommandType.StoredProcedure);

            return parameters.Get<bool>("@Success");
        }
    }
}