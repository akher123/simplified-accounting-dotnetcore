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
    public interface IMaterialReceiveRepository
    {
        Task<string> GetNextMRRNoAsync(long companyId, CancellationToken cancellationToken = default);

        Task<IEnumerable<MaterialReceiveListItem>> GetMaterialReceivesAsync(
            long companyId,
            string searchMrrNo,
            string searchReceiveNo,
            DateTime? searchReceiveDate,
            string searchPoNo,
            int? supplierId,
            int pageNumber,
            int pageSize,
            CancellationToken cancellationToken = default);

        Task<MaterialReceive> GetMaterialReceiveByIdAsync(long materialReceiveId, long companyId, CancellationToken cancellationToken = default);

        Task<IEnumerable<MaterialReceiveDetailListItem>> GetMaterialReceiveDetailsAsync(long materialReceiveId, CancellationToken cancellationToken = default);

        Task<IEnumerable<MaterialReceiveTempDetailListItem>> GetMaterialReceiveTempDetailsAsync(long companyId, long userId, CancellationToken cancellationToken = default);

        Task ClearMaterialReceiveTempDetailsAsync(long companyId, long userId, CancellationToken cancellationToken = default);

        Task LoadMaterialReceiveTempFromMaterialReceiveAsync(long materialReceiveId, long companyId, long userId, CancellationToken cancellationToken = default);

        Task<MaterialReceiveTempSaveResult> SaveMaterialReceiveTempDetailAsync(MaterialReceiveTempDetail line, CancellationToken cancellationToken = default);

        Task<bool> DeleteMaterialReceiveTempDetailAsync(long materialReceiveTempDetailId, long companyId, long userId, CancellationToken cancellationToken = default);

        Task<MaterialReceiveSaveResult> SaveMaterialReceiveAsync(MaterialReceive materialReceive, long userId, CancellationToken cancellationToken = default);

        Task<MaterialReceiveDeleteResult> DeleteMaterialReceiveAsync(long materialReceiveId, long companyId, CancellationToken cancellationToken = default);

        Task<IEnumerable<ItemListItem>> GetItemsAsync(CancellationToken cancellationToken = default);
    }

    public class MaterialReceiveRepository : IMaterialReceiveRepository
    {
        private readonly IApplicationDbContext _dbContext;

        public MaterialReceiveRepository(IApplicationDbContext dbContext)
        {
            _dbContext = dbContext;
        }

        public async Task<string> GetNextMRRNoAsync(long companyId, CancellationToken cancellationToken = default)
        {
            var connection = await _dbContext.GetOpenConnectionAsync(cancellationToken);
            return await connection.QuerySingleAsync<string>(
                MaterialReceiveStoredProcedures.GetNextMRRNo,
                new { CompanyId = companyId },
                commandType: CommandType.StoredProcedure);
        }

        public async Task<IEnumerable<MaterialReceiveListItem>> GetMaterialReceivesAsync(
            long companyId,
            string searchMrrNo,
            string searchReceiveNo,
            DateTime? searchReceiveDate,
            string searchPoNo,
            int? supplierId,
            int pageNumber,
            int pageSize,
            CancellationToken cancellationToken = default)
        {
            var connection = await _dbContext.GetOpenConnectionAsync(cancellationToken);
            return await connection.QueryAsync<MaterialReceiveListItem>(
                MaterialReceiveStoredProcedures.GetMaterialReceives,
                new
                {
                    CompanyId = companyId,
                    SearchMRRNo = string.IsNullOrWhiteSpace(searchMrrNo) ? null : searchMrrNo.Trim(),
                    SearchReceiveNo = string.IsNullOrWhiteSpace(searchReceiveNo) ? null : searchReceiveNo.Trim(),
                    SearchReceiveDate = searchReceiveDate,
                    SearchPoNo = string.IsNullOrWhiteSpace(searchPoNo) ? null : searchPoNo.Trim(),
                    SupplierId = supplierId,
                    PageNumber = pageNumber,
                    PageSize = pageSize
                },
                commandType: CommandType.StoredProcedure);
        }

        public async Task<MaterialReceive> GetMaterialReceiveByIdAsync(long materialReceiveId, long companyId, CancellationToken cancellationToken = default)
        {
            var connection = await _dbContext.GetOpenConnectionAsync(cancellationToken);
            return await connection.QueryFirstOrDefaultAsync<MaterialReceive>(
                MaterialReceiveStoredProcedures.GetMaterialReceiveById,
                new { MaterialReceiveId = materialReceiveId, CompanyId = companyId },
                commandType: CommandType.StoredProcedure);
        }

        public async Task<IEnumerable<MaterialReceiveDetailListItem>> GetMaterialReceiveDetailsAsync(long materialReceiveId, CancellationToken cancellationToken = default)
        {
            var connection = await _dbContext.GetOpenConnectionAsync(cancellationToken);
            return await connection.QueryAsync<MaterialReceiveDetailListItem>(
                MaterialReceiveStoredProcedures.GetMaterialReceiveDetails,
                new { MaterialReceiveId = materialReceiveId },
                commandType: CommandType.StoredProcedure);
        }

        public async Task<IEnumerable<MaterialReceiveTempDetailListItem>> GetMaterialReceiveTempDetailsAsync(long companyId, long userId, CancellationToken cancellationToken = default)
        {
            var connection = await _dbContext.GetOpenConnectionAsync(cancellationToken);
            return await connection.QueryAsync<MaterialReceiveTempDetailListItem>(
                MaterialReceiveStoredProcedures.GetMaterialReceiveTempDetails,
                new { CompanyId = companyId, UserId = userId },
                commandType: CommandType.StoredProcedure);
        }

        public async Task ClearMaterialReceiveTempDetailsAsync(long companyId, long userId, CancellationToken cancellationToken = default)
        {
            var connection = await _dbContext.GetOpenConnectionAsync(cancellationToken);
            await connection.ExecuteAsync(
                MaterialReceiveStoredProcedures.ClearMaterialReceiveTempDetails,
                new { CompanyId = companyId, UserId = userId },
                commandType: CommandType.StoredProcedure);
        }

        public async Task LoadMaterialReceiveTempFromMaterialReceiveAsync(long materialReceiveId, long companyId, long userId, CancellationToken cancellationToken = default)
        {
            var connection = await _dbContext.GetOpenConnectionAsync(cancellationToken);
            await connection.ExecuteAsync(
                MaterialReceiveStoredProcedures.LoadMaterialReceiveTempFromMaterialReceive,
                new { MaterialReceiveId = materialReceiveId, CompanyId = companyId, UserId = userId },
                commandType: CommandType.StoredProcedure);
        }

        public async Task<MaterialReceiveTempSaveResult> SaveMaterialReceiveTempDetailAsync(MaterialReceiveTempDetail line, CancellationToken cancellationToken = default)
        {
            var connection = await _dbContext.GetOpenConnectionAsync(cancellationToken);
            var parameters = new DynamicParameters();
            parameters.Add("@MaterialReceiveTempDetailId", line.MaterialReceiveTempDetailId > 0 ? (long?)line.MaterialReceiveTempDetailId : null);
            parameters.Add("@CompanyId", line.CompanyId);
            parameters.Add("@UserId", line.UserId);
            parameters.Add("@ItemId", line.ItemId);
            parameters.Add("@Quantity", line.Quantity);
            parameters.Add("@Rate", line.Rate);
            parameters.Add("@NewTempDetailId", dbType: DbType.Int64, direction: ParameterDirection.Output);
            parameters.Add("@Success", dbType: DbType.Boolean, direction: ParameterDirection.Output);
            parameters.Add("@Message", dbType: DbType.String, size: 500, direction: ParameterDirection.Output);

            await connection.ExecuteAsync(
                MaterialReceiveStoredProcedures.SaveMaterialReceiveTempDetail,
                parameters,
                commandType: CommandType.StoredProcedure);

            return new MaterialReceiveTempSaveResult
            {
                Success = parameters.Get<bool>("@Success"),
                Message = parameters.Get<string>("@Message"),
                NewTempDetailId = parameters.Get<long>("@NewTempDetailId")
            };
        }

        public async Task<bool> DeleteMaterialReceiveTempDetailAsync(long materialReceiveTempDetailId, long companyId, long userId, CancellationToken cancellationToken = default)
        {
            var connection = await _dbContext.GetOpenConnectionAsync(cancellationToken);
            var parameters = new DynamicParameters();
            parameters.Add("@MaterialReceiveTempDetailId", materialReceiveTempDetailId);
            parameters.Add("@CompanyId", companyId);
            parameters.Add("@UserId", userId);
            parameters.Add("@Success", dbType: DbType.Boolean, direction: ParameterDirection.Output);

            await connection.ExecuteAsync(
                MaterialReceiveStoredProcedures.DeleteMaterialReceiveTempDetail,
                parameters,
                commandType: CommandType.StoredProcedure);

            return parameters.Get<bool>("@Success");
        }

        public async Task<MaterialReceiveSaveResult> SaveMaterialReceiveAsync(MaterialReceive materialReceive, long userId, CancellationToken cancellationToken = default)
        {
            var connection = await _dbContext.GetOpenConnectionAsync(cancellationToken);
            var parameters = new DynamicParameters();
            parameters.Add("@MaterialReceiveId", materialReceive.MaterialReceiveId > 0 ? (long?)materialReceive.MaterialReceiveId : null);
            parameters.Add("@CompanyId", materialReceive.CompanyId);
            parameters.Add("@UserId", userId);
            parameters.Add("@PoNo", materialReceive.PoNo);
            parameters.Add("@SupplierId", materialReceive.SupplierId);
            parameters.Add("@ReceiveNo", materialReceive.ReceiveNo);
            parameters.Add("@ReceiveDate", materialReceive.ReceiveDate.Date);
            parameters.Add("@BillNo", materialReceive.BillNo);
            parameters.Add("@BillDate", materialReceive.BillDate);
            parameters.Add("@AccountId", materialReceive.AccountId);
            parameters.Add("@Remarks", materialReceive.Remarks);
            parameters.Add("@Success", dbType: DbType.Boolean, direction: ParameterDirection.Output);
            parameters.Add("@Message", dbType: DbType.String, size: 500, direction: ParameterDirection.Output);
            parameters.Add("@SavedMaterialReceiveId", dbType: DbType.Int64, direction: ParameterDirection.Output);

            await connection.ExecuteAsync(
                MaterialReceiveStoredProcedures.SaveMaterialReceive,
                parameters,
                commandType: CommandType.StoredProcedure);

            return new MaterialReceiveSaveResult
            {
                Success = parameters.Get<bool>("@Success"),
                Message = parameters.Get<string>("@Message"),
                SavedMaterialReceiveId = parameters.Get<long>("@SavedMaterialReceiveId")
            };
        }

        public async Task<MaterialReceiveDeleteResult> DeleteMaterialReceiveAsync(long materialReceiveId, long companyId, CancellationToken cancellationToken = default)
        {
            var connection = await _dbContext.GetOpenConnectionAsync(cancellationToken);
            var parameters = new DynamicParameters();
            parameters.Add("@MaterialReceiveId", materialReceiveId);
            parameters.Add("@CompanyId", companyId);
            parameters.Add("@Success", dbType: DbType.Boolean, direction: ParameterDirection.Output);
            parameters.Add("@Message", dbType: DbType.String, size: 500, direction: ParameterDirection.Output);

            await connection.ExecuteAsync(
                MaterialReceiveStoredProcedures.DeleteMaterialReceive,
                parameters,
                commandType: CommandType.StoredProcedure);

            return new MaterialReceiveDeleteResult
            {
                Success = parameters.Get<bool>("@Success"),
                Message = parameters.Get<string>("@Message")
            };
        }

        public async Task<IEnumerable<ItemListItem>> GetItemsAsync(CancellationToken cancellationToken = default)
        {
            var connection = await _dbContext.GetOpenConnectionAsync(cancellationToken);
            return await connection.QueryAsync<ItemListItem>(
                ItemStoredProcedures.GetItems,
                commandType: CommandType.StoredProcedure);
        }
    }
}