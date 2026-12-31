using System;
using System.Collections.Generic;
using System.Threading;
using System.Threading.Tasks;
using EchoLogyxErp.Accounting.Data.Repository;
using EchoLogyxErp.Accounting.Shared.Models;

namespace EchoLogyxErp.Accounting.Service.Services
{
    public interface ITrialBalanceReportService
    {
        Task<IReadOnlyList<TrialBalanceReportRow>> GetTrialBalanceReportAsync(long companyId, long userId, DateTime fromDate, DateTime toDate, CancellationToken cancellationToken = default);
    }

    public sealed class TrialBalanceReportService : ITrialBalanceReportService
    {
        private readonly ITrialBalanceReportRepository _repository;

        public TrialBalanceReportService(ITrialBalanceReportRepository repository)
        {
            _repository = repository;
        }

        public async Task<IReadOnlyList<TrialBalanceReportRow>> GetTrialBalanceReportAsync(long companyId, long userId, DateTime fromDate, DateTime toDate, CancellationToken cancellationToken = default)
        {
            if (companyId <= 0)
            {
                throw new ArgumentOutOfRangeException(nameof(companyId));
            }

            if (userId <= 0)
            {
                throw new ArgumentOutOfRangeException(nameof(userId));
            }

            if (fromDate.Date > toDate.Date)
            {
                throw new ArgumentException("From date cannot be after to date.");
            }

            var rows = await _repository.GetTrialBalanceReportAsync(companyId, userId, fromDate, toDate, cancellationToken);
            return new List<TrialBalanceReportRow>(rows);
        }
    }
}