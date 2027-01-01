import PeriodFields from '../components/PeriodFields'
import ReportScreen from '../components/ReportScreen'
import { defaultPeriod, periodSchema } from '../model/reportSchemas'

export default function PaymentRegisterPage() {
  return (
    <ReportScreen
      title="Payment register"
      lead="Approved cash, bank and LC payments of a period."
      path="get-payment-register"
      schema={periodSchema}
      defaults={defaultPeriod}
    >
      {(form) => <PeriodFields {...form} />}
    </ReportScreen>
  )
}
