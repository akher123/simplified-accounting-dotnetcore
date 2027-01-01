// The statuses of supplier bills and vouchers.
const TONES = {
  Draft: 'secondary',
  Submitted: 'primary',
  Accepted: 'success',
  Approved: 'success',
  Rejected: 'danger',
  Returned: 'warning',
}

/** A document status as a coloured label. The word is always shown, so colour is not the only cue. */
export default function StatusBadge({ status }) {
  if (!status) return null

  return <span className={`erp-status erp-status-${TONES[status] ?? 'secondary'}`}>{status}</span>
}
