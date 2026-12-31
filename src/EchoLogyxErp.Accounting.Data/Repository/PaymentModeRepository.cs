using System.Collections.Generic;
using System.Data;
using System.Threading;
using System.Threading.Tasks;
using Dapper;
using EchoLogyxErp.Accounting.Data.Context;
using EchoLogyxErp.Accounting.Data.Entities;

namespace EchoLogyxErp.Accounting.Data.Repository
{
    public interface IPaymentModeRepository
    {
        Task<IEnumerable<PaymentMode>> GetPaymentModesAsync(long companyId, CancellationToken cancellationToken = default);

        Task<PaymentMode> GetPaymentModeByIdAsync(long paymentModeId, CancellationToken cancellationToken = default);

        Task<long> CreatePaymentModeAsync(PaymentMode paymentMode, CancellationToken cancellationToken = default);

        Task<bool> UpdatePaymentModeAsync(PaymentMode paymentMode, CancellationToken cancellationToken = default);

        Task<bool> DeletePaymentModeAsync(long paymentModeId, CancellationToken cancellationToken = default);
    }

    public class PaymentModeRepository : IPaymentModeRepository
    {
        private readonly IApplicationDbContext _dbContext;

        public PaymentModeRepository(IApplicationDbContext dbContext)
        {
            _dbContext = dbContext;
        }

        public async Task<IEnumerable<PaymentMode>> GetPaymentModesAsync(long companyId, CancellationToken cancellationToken = default)
        {
            var connection = await _dbContext.GetOpenConnectionAsync(cancellationToken);
            return await connection.QueryAsync<PaymentMode>(
                PaymentModeStoredProcedures.GetPaymentModes,
                new { CompanyId = companyId },
                commandType: CommandType.StoredProcedure);
        }

        public async Task<PaymentMode> GetPaymentModeByIdAsync(long paymentModeId, CancellationToken cancellationToken = default)
        {
            var connection = await _dbContext.GetOpenConnectionAsync(cancellationToken);
            return await connection.QueryFirstOrDefaultAsync<PaymentMode>(
                PaymentModeStoredProcedures.GetPaymentModeById,
                new { PaymentModeId = paymentModeId },
                commandType: CommandType.StoredProcedure);
        }

        public async Task<long> CreatePaymentModeAsync(PaymentMode paymentMode, CancellationToken cancellationToken = default)
        {
            var connection = await _dbContext.GetOpenConnectionAsync(cancellationToken);
            var parameters = new DynamicParameters();
            parameters.Add("@CompanyId", paymentMode.CompanyId);
            parameters.Add("@ModeName", paymentMode.ModeName);
            parameters.Add("@ModeCode", paymentMode.ModeCode);
            parameters.Add("@ShortName", paymentMode.ShortName);
            parameters.Add("@Remarks", paymentMode.Remarks);
            parameters.Add("@PaymentModeId", dbType: DbType.Int64, direction: ParameterDirection.Output);

            await connection.ExecuteAsync(
                PaymentModeStoredProcedures.CreatePaymentMode,
                parameters,
                commandType: CommandType.StoredProcedure);

            return parameters.Get<long>("@PaymentModeId");
        }

        public async Task<bool> UpdatePaymentModeAsync(PaymentMode paymentMode, CancellationToken cancellationToken = default)
        {
            var connection = await _dbContext.GetOpenConnectionAsync(cancellationToken);
            var parameters = new DynamicParameters();
            parameters.Add("@PaymentModeId", paymentMode.PaymentModeId);
            parameters.Add("@CompanyId", paymentMode.CompanyId);
            parameters.Add("@ModeName", paymentMode.ModeName);
            parameters.Add("@ModeCode", paymentMode.ModeCode);
            parameters.Add("@ShortName", paymentMode.ShortName);
            parameters.Add("@Remarks", paymentMode.Remarks);
            parameters.Add("@Success", dbType: DbType.Boolean, direction: ParameterDirection.Output);

            await connection.ExecuteAsync(
                PaymentModeStoredProcedures.UpdatePaymentMode,
                parameters,
                commandType: CommandType.StoredProcedure);

            return parameters.Get<bool>("@Success");
        }

        public async Task<bool> DeletePaymentModeAsync(long paymentModeId, CancellationToken cancellationToken = default)
        {
            var connection = await _dbContext.GetOpenConnectionAsync(cancellationToken);
            var parameters = new DynamicParameters();
            parameters.Add("@PaymentModeId", paymentModeId);
            parameters.Add("@Success", dbType: DbType.Boolean, direction: ParameterDirection.Output);

            await connection.ExecuteAsync(
                PaymentModeStoredProcedures.DeletePaymentMode,
                parameters,
                commandType: CommandType.StoredProcedure);

            return parameters.Get<bool>("@Success");
        }
    }
}