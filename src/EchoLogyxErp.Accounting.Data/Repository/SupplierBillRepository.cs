using System;
using System.Collections.Generic;
using System.Data;
using System.Threading;
using System.Threading.Tasks;
using Dapper;
using EchoLogyxErp.Accounting.Data.Context;
using EchoLogyxErp.Accounting.Data.Entities;

namespace EchoLogyxErp.Accounting.Data.Repository
{
    public interface ISupplierBillRepository
    {
        Task<string> GetNextSupplierBillNoAsync(long companyId, CancellationToken cancellationToken = default);

        Task<IEnumerable<SupplierBillListItem>> GetSupplierBillsAsync(
            long companyId,
            string searchBillNo,
            int? supplierId,
            string status,
            DateTime? searchBillDate,
            int pageNumber,
            int pageSize,
            CancellationToken cancellationToken = default);

        Task<SupplierBill> GetSupplierBillByIdAsync(long supplierBillId, long companyId, CancellationToken cancellationToken = default);

        Task<IEnumerable<SupplierBillDetailListItem>> GetSupplierBillDetailsAsync(long supplierBillId, CancellationToken cancellationToken = default);

        Task<IEnumerable<BillableMaterialReceiveListItem>> GetBillableMaterialReceivesAsync(
            long companyId,
            int supplierId,
            long? supplierBillId,
            DateTime? receiveDateFrom,
            DateTime? receiveDateTo,
            CancellationToken cancellationToken = default);

        Task<SupplierBillSaveResult> SaveSupplierBillAsync(
            long? supplierBillId,
            long companyId,
            long userId,
            int supplierId,
            DateTime billDate,
            string remarks,
            IEnumerable<long> materialReceiveIds,
            CancellationToken cancellationToken = default);

        Task<SupplierBillActionResult> SubmitSupplierBillAsync(long supplierBillId, long companyId, long userId, CancellationToken cancellationToken = default);

        Task<SupplierBillActionResult> VerifySupplierBillAsync(
            long supplierBillId,
            long companyId,
            long userId,
            string action,
            string reason,
            CancellationToken cancellationToken = default);

        Task<IEnumerable<SupplierBillJournalPreviewLine>> GetSupplierBillJournalPreviewAsync(
            long supplierBillId,
            long companyId,
            CancellationToken cancellationToken = default);
    }

    public class SupplierBillRepository : ISupplierBillRepository
    {
        private readonly IApplicationDbContext _dbContext;

        public SupplierBillRepository(IApplicationDbContext dbContext)
        {
            _dbContext = dbContext;
        }

        public async Task<string> GetNextSupplierBillNoAsync(long companyId, CancellationToken cancellationToken = default)
        {
            var connection = await _dbContext.GetOpenConnectionAsync(cancellationToken);
            return await connection.QuerySingleAsync<string>(
                SupplierBillStoredProcedures.GetNextSupplierBillNo,
                new { CompanyId = companyId },
                commandType: CommandType.StoredProcedure);
        }

        public async Task<IEnumerable<SupplierBillListItem>> GetSupplierBillsAsync(
            long companyId,
            string searchBillNo,
            int? supplierId,
            string status,
            DateTime? searchBillDate,
            int pageNumber,
            int pageSize,
            CancellationToken cancellationToken = default)
        {
            var connection = await _dbContext.GetOpenConnectionAsync(cancellationToken);
            return await connection.QueryAsync<SupplierBillListItem>(
                SupplierBillStoredProcedures.GetSupplierBills,
                new
                {
                    CompanyId = companyId,
                    SearchBillNo = string.IsNullOrWhiteSpace(searchBillNo) ? null : searchBillNo.Trim(),
                    SupplierId = supplierId,
                    Status = string.IsNullOrWhiteSpace(status) ? null : status.Trim(),
                    SearchBillDate = searchBillDate,
                    PageNumber = pageNumber,
                    PageSize = pageSize
                },
                commandType: CommandType.StoredProcedure);
        }

        public async Task<SupplierBill> GetSupplierBillByIdAsync(long supplierBillId, long companyId, CancellationToken cancellationToken = default)
        {
            var connection = await _dbContext.GetOpenConnectionAsync(cancellationToken);
            return await connection.QueryFirstOrDefaultAsync<SupplierBill>(
                SupplierBillStoredProcedures.GetSupplierBillById,
                new { SupplierBillId = supplierBillId, CompanyId = companyId },
                commandType: CommandType.StoredProcedure);
        }

        public async Task<IEnumerable<SupplierBillDetailListItem>> GetSupplierBillDetailsAsync(long supplierBillId, CancellationToken cancellationToken = default)
        {
            var connection = await _dbContext.GetOpenConnectionAsync(cancellationToken);
            return await connection.QueryAsync<SupplierBillDetailListItem>(
                SupplierBillStoredProcedures.GetSupplierBillDetails,
                new { SupplierBillId = supplierBillId },
                commandType: CommandType.StoredProcedure);
        }

        public async Task<IEnumerable<BillableMaterialReceiveListItem>> GetBillableMaterialReceivesAsync(
            long companyId,
            int supplierId,
            long? supplierBillId,
            DateTime? receiveDateFrom,
            DateTime? receiveDateTo,
            CancellationToken cancellationToken = default)
        {
            var connection = await _dbContext.GetOpenConnectionAsync(cancellationToken);
            return await connection.QueryAsync<BillableMaterialReceiveListItem>(
                SupplierBillStoredProcedures.GetBillableMaterialReceives,
                new
                {
                    CompanyId = companyId,
                    SupplierId = supplierId,
                    SupplierBillId = supplierBillId > 0 ? supplierBillId : null,
                    ReceiveDateFrom = receiveDateFrom?.Date,
                    ReceiveDateTo = receiveDateTo?.Date
                },
                commandType: CommandType.StoredProcedure);
        }

        public async Task<SupplierBillSaveResult> SaveSupplierBillAsync(
            long? supplierBillId,
            long companyId,
            long userId,
            int supplierId,
            DateTime billDate,
            string remarks,
            IEnumerable<long> materialReceiveIds,
            CancellationToken cancellationToken = default)
        {
            var table = new DataTable();
            table.Columns.Add("MaterialReceiveId", typeof(long));
            foreach (var id in materialReceiveIds ?? Array.Empty<long>())
            {
                if (id > 0)
                {
                    table.Rows.Add(id);
                }
            }

            var connection = await _dbContext.GetOpenConnectionAsync(cancellationToken);
            var parameters = new DynamicParameters();
            parameters.Add("@SupplierBillId", supplierBillId > 0 ? supplierBillId : null);
            parameters.Add("@CompanyId", companyId);
            parameters.Add("@UserId", userId);
            parameters.Add("@SupplierId", supplierId);
            parameters.Add("@BillDate", billDate.Date);
            parameters.Add("@Remarks", remarks);
            parameters.Add(
                "@MaterialReceiveIds",
                table.AsTableValuedParameter("accounting.SupplierBillMaterialReceiveIdList"));
            parameters.Add("@Success", dbType: DbType.Boolean, direction: ParameterDirection.Output);
            parameters.Add("@Message", dbType: DbType.String, size: 500, direction: ParameterDirection.Output);
            parameters.Add("@SavedSupplierBillId", dbType: DbType.Int64, direction: ParameterDirection.Output);

            await connection.ExecuteAsync(
                SupplierBillStoredProcedures.SaveSupplierBill,
                parameters,
                commandType: CommandType.StoredProcedure);

            return new SupplierBillSaveResult
            {
                Success = parameters.Get<bool>("@Success"),
                Message = parameters.Get<string>("@Message"),
                SavedSupplierBillId = parameters.Get<long>("@SavedSupplierBillId")
            };
        }

        public async Task<SupplierBillActionResult> SubmitSupplierBillAsync(long supplierBillId, long companyId, long userId, CancellationToken cancellationToken = default)
        {
            return await ExecuteActionAsync(
                SupplierBillStoredProcedures.SubmitSupplierBill,
                supplierBillId,
                companyId,
                userId,
                cancellationToken);
        }

        public async Task<SupplierBillActionResult> VerifySupplierBillAsync(
            long supplierBillId,
            long companyId,
            long userId,
            string action,
            string reason,
            CancellationToken cancellationToken = default)
        {
            var connection = await _dbContext.GetOpenConnectionAsync(cancellationToken);
            var parameters = new DynamicParameters();
            parameters.Add("@SupplierBillId", supplierBillId);
            parameters.Add("@CompanyId", companyId);
            parameters.Add("@UserId", userId);
            parameters.Add("@Action", action);
            parameters.Add("@Reason", reason);
            parameters.Add("@Success", dbType: DbType.Boolean, direction: ParameterDirection.Output);
            parameters.Add("@Message", dbType: DbType.String, size: 500, direction: ParameterDirection.Output);

            await connection.ExecuteAsync(
                SupplierBillStoredProcedures.VerifySupplierBill,
                parameters,
                commandType: CommandType.StoredProcedure);

            return new SupplierBillActionResult
            {
                Success = parameters.Get<bool>("@Success"),
                Message = parameters.Get<string>("@Message")
            };
        }

        public async Task<IEnumerable<SupplierBillJournalPreviewLine>> GetSupplierBillJournalPreviewAsync(
            long supplierBillId,
            long companyId,
            CancellationToken cancellationToken = default)
        {
            var connection = await _dbContext.GetOpenConnectionAsync(cancellationToken);
            return await connection.QueryAsync<SupplierBillJournalPreviewLine>(
                SupplierBillStoredProcedures.GetSupplierBillJournalPreview,
                new { SupplierBillId = supplierBillId, CompanyId = companyId },
                commandType: CommandType.StoredProcedure);
        }

        private async Task<SupplierBillActionResult> ExecuteActionAsync(
            string procedure,
            long supplierBillId,
            long companyId,
            long userId,
            CancellationToken cancellationToken)
        {
            var connection = await _dbContext.GetOpenConnectionAsync(cancellationToken);
            var parameters = new DynamicParameters();
            parameters.Add("@SupplierBillId", supplierBillId);
            parameters.Add("@CompanyId", companyId);
            parameters.Add("@UserId", userId);
            parameters.Add("@Success", dbType: DbType.Boolean, direction: ParameterDirection.Output);
            parameters.Add("@Message", dbType: DbType.String, size: 500, direction: ParameterDirection.Output);

            await connection.ExecuteAsync(
                procedure,
                parameters,
                commandType: CommandType.StoredProcedure);

            return new SupplierBillActionResult
            {
                Success = parameters.Get<bool>("@Success"),
                Message = parameters.Get<string>("@Message")
            };
        }
    }
}