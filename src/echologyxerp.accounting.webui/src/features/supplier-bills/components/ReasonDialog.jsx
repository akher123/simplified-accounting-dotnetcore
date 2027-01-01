import SharedReasonDialog from '@/shared/components/ReasonDialog'
import { BILL_LIMITS } from '../model/billRules'

const ACTIONS = {
  reject: {
    title: 'Reject supplier bill',
    submitLabel: 'Reject bill',
    label: 'Rejection reason',
    requiredMessage: 'Reason is required for rejection.',
  },
  return: { title: 'Return for correction', submitLabel: 'Return bill', label: 'Comments (optional)' },
}

/** Asks why a bill is rejected or returned. */
export default function ReasonDialog({ action, ...props }) {
  return (
    <SharedReasonDialog
      {...ACTIONS[action]}
      subtitle="The bill preparer sees what you write here."
      maxLength={BILL_LIMITS.reason}
      {...props}
    />
  )
}
