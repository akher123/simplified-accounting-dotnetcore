import { Alert } from 'react-bootstrap'
import ProgressSteps from '@/shared/components/ProgressSteps'
import { VOUCHER_STATUS } from '../model/voucherRules'

const STEPS = ['Entry', 'Waiting for approval', 'Approved']

const POSITIONS = {
  [VOUCHER_STATUS.submitted]: { at: 1 },
  [VOUCHER_STATUS.approved]: { at: STEPS.length },
  [VOUCHER_STATUS.rejected]: { at: 1, problem: 'Rejected' },
}

/** Where the voucher stands, and why when it was rejected. */
export default function VoucherProgress({ voucher, isEditing }) {
  return (
    <>
      <ProgressSteps label="Voucher progress" steps={STEPS} {...(POSITIONS[voucher?.voucherStatus] ?? { at: 0 })} />
      {voucher?.voucherStatus === VOUCHER_STATUS.rejected && (
        <Alert variant="danger" role="status">
          <strong>Rejected.</strong>{' '}
          <span className="erp-notice-text">{voucher.rejectionReason || 'No reason was recorded.'}</span>
          {isEditing && <span className="d-block mt-1">Correct it and save to send it for approval again.</span>}
        </Alert>
      )}
    </>
  )
}
