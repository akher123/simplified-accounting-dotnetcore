import { Controller } from 'react-hook-form'
import { AccountSelect } from '@/features/chart-of-accounts'
import { accountPeriodSchema, defaultPeriod } from '../model/reportSchemas'
import PeriodFields from './PeriodFields'
import ReportScreen from './ReportScreen'

const defaults = () => ({ accountId: '', ...defaultPeriod() })

/** A statement of one account over a period: the general ledger and the supplier ledger. */
export default function AccountLedger({ accountLabel, accountFilter, message, ...screen }) {
  return (
    <ReportScreen {...screen} schema={accountPeriodSchema(message)} defaults={defaults}>
      {({ register, control, errors }) => (
        <>
          <Controller
            name="accountId"
            control={control}
            render={({ field }) => (
              <AccountSelect
                {...field}
                label={accountLabel}
                filter={accountFilter}
                required
                groupClassName="col-12 col-md-6 col-xl-4"
                error={errors.accountId}
              />
            )}
          />
          <PeriodFields register={register} errors={errors} />
        </>
      )}
    </ReportScreen>
  )
}
