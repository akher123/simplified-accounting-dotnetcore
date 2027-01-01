import ProgressSteps from '@/shared/components/ProgressSteps'
import { BILL_STATUS } from '../model/billRules'

const STEPS = ['Draft', 'Submitted', 'Accepted', 'Voucher approved']

/** Which step the bill is on, and what that step is called when something went wrong there. */
function position({ status, voucherStatus, postedDate }) {
  if (status === BILL_STATUS.returned) return { at: 0, problem: 'Returned' }
  if (status === BILL_STATUS.submitted) return { at: 1 }
  if (status === BILL_STATUS.rejected) return { at: 2, problem: 'Rejected' }
  if (status === BILL_STATUS.accepted) {
    if (postedDate) return { at: STEPS.length }
    if (voucherStatus === 'Rejected') return { at: 3, problem: 'Voucher rejected' }
    return { at: 2 }
  }
  return { at: 0 }
}

export default function BillProgress({ bill }) {
  return <ProgressSteps label="Bill progress" steps={STEPS} {...position(bill)} />
}
