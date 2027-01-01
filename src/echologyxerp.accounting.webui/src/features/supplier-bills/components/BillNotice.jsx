import { Alert } from 'react-bootstrap'
import { formatDate, fromUtc } from '@/shared/lib/date'
import { BILL_STATUS } from '../model/billRules'

function noticeFor({ status, rejectionReason, voucherPostNo, voucherStatus, postedDate }) {
  const voucher = voucherPostNo ? `BV ref ${voucherPostNo}` : 'The BV voucher'

  switch (status) {
    case BILL_STATUS.returned:
      return { variant: 'warning', title: 'Returned for correction', text: rejectionReason || 'No comment was given.' }
    case BILL_STATUS.rejected:
      return { variant: 'danger', title: 'Rejected', text: rejectionReason || 'No reason was recorded.' }
    case BILL_STATUS.submitted:
      return { variant: 'info', title: 'Waiting for verification' }
    case BILL_STATUS.accepted:
      if (postedDate) {
        return { variant: 'success', title: 'Posted', text: `${voucher} was approved on ${formatDate(fromUtc(postedDate))}.` }
      }
      if (voucherStatus === 'Rejected') {
        return { variant: 'danger', title: 'Voucher rejected', text: `${voucher} was rejected by the senior accountant.` }
      }
      return {
        variant: 'success',
        title: 'Accepted',
        text: voucherPostNo ? `${voucher} is waiting for senior approval.` : undefined,
      }
    default:
      return null
  }
}

/** Says where the bill stands, and why when it came back. */
export default function BillNotice({ bill }) {
  const notice = noticeFor(bill)
  if (!notice) return null

  return (
    <Alert variant={notice.variant} className="erp-notice" role="status">
      <strong>{notice.title}.</strong> {notice.text && <span className="erp-notice-text">{notice.text}</span>}
    </Alert>
  )
}
