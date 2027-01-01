import { useState } from 'react'
import { Button, Spinner } from 'react-bootstrap'
import { Link, useLocation, useParams } from 'react-router'
import ErrorAlert from '@/shared/components/ErrorAlert'
import PageHeader from '@/shared/components/PageHeader'
import StatusBadge from '@/shared/components/StatusBadge'
import { useDocumentTitle } from '@/shared/hooks/useDocumentTitle'
import { formatAmount } from '@/shared/lib/money'
import VoucherDecision from '../components/VoucherDecision'
import VoucherDocument from '../components/VoucherDocument'
import { useDecideVoucher, useVoucher, useVoucherLines } from '../model/useVouchers'
import { sumAmounts, VOUCHER_STATUS } from '../model/voucherRules'
import './vouchers.css'

function Review({ voucherId, listPath }) {
  const isValid = Number.isInteger(voucherId) && voucherId > 0
  const voucher = useVoucher(isValid ? voucherId : 0)
  const lines = useVoucherLines(isValid ? voucherId : 0)
  const decide = useDecideVoucher()
  const [action, setAction] = useState(null)

  const isSubmitted = voucher.data?.voucherStatus === VOUCHER_STATUS.submitted
  const amount = lines.data && sumAmounts(lines.data, 'debitAmount')

  const open = (next) => {
    decide.reset()
    setAction(next)
  }

  const renderBody = () => {
    if (!isValid || voucher.data === null) return <ErrorAlert messages={['Voucher not found.']} />

    if (voucher.error && !voucher.data) {
      return (
        <ErrorAlert messages={voucher.error.messages}>
          <Button variant="outline-danger" size="sm" className="mt-2" onClick={() => voucher.refetch()}>
            Try again
          </Button>
        </ErrorAlert>
      )
    }

    if (!voucher.data) {
      return (
        <div className="erp-table-state" role="status">
          <Spinner size="sm" aria-hidden="true" />
          <span>Loading…</span>
        </div>
      )
    }

    return (
      <>
        <VoucherDocument voucher={voucher.data} />
        {isSubmitted ? (
          <div className="erp-summary">
            <div className="erp-total">
              <span className="erp-total-label">Amount</span>
              <span className="erp-total-value">{amount === undefined ? '…' : formatAmount(amount, 2)}</span>
            </div>
            <div className="d-flex flex-wrap justify-content-end gap-2 ms-auto">
              <Button variant="outline-danger" onClick={() => open('reject')}>
                Reject
              </Button>
              {/* Approving what has not been seen is not offered. */}
              <Button variant="success" className="px-4" disabled={!lines.data} onClick={() => open('approve')}>
                Approve
              </Button>
            </div>
          </div>
        ) : (
          <Link to={listPath} className="btn btn-primary">
            Back to vouchers awaiting approval
          </Link>
        )}
      </>
    )
  }

  return (
    <div className="erp-doc">
      <Link to={listPath} className="erp-back">
        <span aria-hidden="true">← </span>Back to list
      </Link>
      <PageHeader
        kicker="Voucher approval"
        title={voucher.data ? `Voucher review ${voucher.data.postNo}` : 'Voucher review'}
        actions={<StatusBadge status={voucher.data?.voucherStatus} />}
      />
      {renderBody()}

      {action && voucher.data && (
        <VoucherDecision
          voucher={voucher.data}
          amount={amount}
          action={action}
          decide={decide}
          onClose={() => setAction(null)}
        />
      )}
    </div>
  )
}

export default function VoucherReviewPage() {
  useDocumentTitle('Voucher approval')

  const { id } = useParams()
  const location = useLocation()

  return (
    <Review
      key={location.key}
      voucherId={Number(id)}
      listPath={`/voucher-approval${location.state?.listSearch ?? ''}`}
    />
  )
}
