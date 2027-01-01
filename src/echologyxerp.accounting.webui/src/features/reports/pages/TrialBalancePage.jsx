import PeriodFields from '../components/PeriodFields'
import ReportScreen from '../components/ReportScreen'
import { defaultPeriod, periodSchema } from '../model/reportSchemas'

export default function TrialBalancePage() {
  return (
    <ReportScreen
      title="Trial balance"
      lead="Opening, debit, credit and balance of every account for a period."
      path="get-trial-balance-report"
      schema={periodSchema}
      defaults={defaultPeriod}
    >
      {(form) => <PeriodFields {...form} />}
    </ReportScreen>
  )
}
