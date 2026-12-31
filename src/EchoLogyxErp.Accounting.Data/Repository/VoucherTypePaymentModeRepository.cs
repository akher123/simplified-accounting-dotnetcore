using System.Collections.Generic;
using System.Data;
using System.Linq;
using System.Threading;
using System.Threading.Tasks;
using Dapper;
using EchoLogyxErp.Accounting.Data.Context;
using EchoLogyxErp.Accounting.Data.Entities;

namespace EchoLogyxErp.Accounting.Data.Repository
{
    public interface IVoucherTypePaymentModeRepository
    {
        Task<IEnumerable<VoucherTypePaymentModeListItem>> GetVoucherTypePaymentModesAsync(long companyId, long? voucherTypeId, CancellationToken cancellationToken = default);

        Task<IEnumerable<long>> GetMappedPaymentModeIdsAsync(long companyId, long voucherTypeId, CancellationToken cancellationToken = default);

        Task<bool> SetMappedPaymentModesAsync(long companyId, long voucherTypeId, IEnumerable<long> paymentModeIds, CancellationToken cancellationToken = default);

        Task<bool> DeleteVoucherTypePaymentModeAsync(long voucherTypePaymentModeId, CancellationToken cancellationToken = default);
    }

    public class VoucherTypePaymentModeRepository : IVoucherTypePaymentModeRepository
    {
        private readonly IApplicationDbContext _dbContext;

        public VoucherTypePaymentModeRepository(IApplicationDbContext dbContext)
        {
            _dbContext = dbContext;
        }

        public async Task<IEnumerable<VoucherTypePaymentModeListItem>> GetVoucherTypePaymentModesAsync(long companyId, long? voucherTypeId, CancellationToken cancellationToken = default)
        {
            var connection = await _dbContext.GetOpenConnectionAsync(cancellationToken);
            return await connection.QueryAsync<VoucherTypePaymentModeListItem>(
                VoucherTypePaymentModeStoredProcedures.GetVoucherTypePaymentModes,
                new { CompanyId = companyId, VoucherTypeId = voucherTypeId },
                commandType: CommandType.StoredProcedure);
        }

        public async Task<IEnumerable<long>> GetMappedPaymentModeIdsAsync(long companyId, long voucherTypeId, CancellationToken cancellationToken = default)
        {
            var connection = await _dbContext.GetOpenConnectionAsync(cancellationToken);
            return await connection.QueryAsync<long>(
                VoucherTypePaymentModeStoredProcedures.GetMappedPaymentModeIds,
                new { CompanyId = companyId, VoucherTypeId = voucherTypeId },
                commandType: CommandType.StoredProcedure);
        }

        public async Task<bool> SetMappedPaymentModesAsync(long companyId, long voucherTypeId, IEnumerable<long> paymentModeIds, CancellationToken cancellationToken = default)
        {
            var idList = paymentModeIds == null
                ? string.Empty
                : string.Join(",", paymentModeIds.Where(id => id > 0).Distinct());

            var connection = await _dbContext.GetOpenConnectionAsync(cancellationToken);
            var parameters = new DynamicParameters();
            parameters.Add("@CompanyId", companyId);
            parameters.Add("@VoucherTypeId", voucherTypeId);
            parameters.Add("@PaymentModeIds", idList);
            parameters.Add("@Success", dbType: DbType.Boolean, direction: ParameterDirection.Output);

            await connection.ExecuteAsync(
                VoucherTypePaymentModeStoredProcedures.SetVoucherTypePaymentModes,
                parameters,
                commandType: CommandType.StoredProcedure);

            return parameters.Get<bool>("@Success");
        }

        public async Task<bool> DeleteVoucherTypePaymentModeAsync(long voucherTypePaymentModeId, CancellationToken cancellationToken = default)
        {
            var connection = await _dbContext.GetOpenConnectionAsync(cancellationToken);
            var parameters = new DynamicParameters();
            parameters.Add("@VoucherTypePaymentModeId", voucherTypePaymentModeId);
            parameters.Add("@Success", dbType: DbType.Boolean, direction: ParameterDirection.Output);

            await connection.ExecuteAsync(
                VoucherTypePaymentModeStoredProcedures.DeleteVoucherTypePaymentMode,
                parameters,
                commandType: CommandType.StoredProcedure);

            return parameters.Get<bool>("@Success");
        }
    }
}