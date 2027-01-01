import { useState } from 'react'
import { Button, Spinner } from 'react-bootstrap'
import { Link, useLocation, useParams } from 'react-router'
import ConfirmDialog from '@/shared/components/ConfirmDialog'
import ErrorAlert from '@/shared/components/ErrorAlert'
import PageHeader from '@/shared/components/PageHeader'
import StatusBadge from '@/shared/components/StatusBadge'
import { useToast } from '@/shared/components/toast/useToast'
import { useDocumentTitle } from '@/shared/hooks/useDocumentTitle'
import { formatAmount } from '@/shared/lib/money'
import BillDocument from '../components/BillDocument'
import JournalPreview from '../components/JournalPreview'
import ReasonDialog from '../components/ReasonDialog'
import { BILL_STATUS } from '../model/billRules'
import { useBill, useJournalPreview, useVerifyBill } from '../model/useSupplierBills'
import './supplierBills.css'

const DONE = { reject: 'Supplier bill rejected.', return: 'Supplier bill returned for correction.' }

function Review({ billId, listPath }) {
  const toast = useToast()
  const isValid = Number.isInteger(billId) && billId > 0
  const bill = useBill(isValid ? billId : 0)
  const isSubmitted = bill.data?.status === BILL_STATUS.submitted
  const preview = useJournalPreview(billId, isSubmitted)
  // Held here, not in the action bar, which goes away once the bill has been decided.
  const verify = useVerifyBill(billId)
  const [dialog, setDialog] = useState(null)

  const open = (action) => {
    verify.reset()
    setDialog(action)
  }

  const decide = (action, reason) =>
    verify.mutate(
      { action, reason },
      {
        onSuccess: (message) => {
          setDialog(null)
          toast.success(action === 'accept' ? message : DONE[action])
        },
      },
    )

  const renderBody = () => {
    if (!isValid) return <ErrorAlert messages={['Supplier bill not found.']} />

    if (bill.error && !bill.data) {
      return (
        <ErrorAlert messages={bill.error.messages}>
          <Button variant="outline-danger" size="sm" className="mt-2" onClick={() => bill.refetch()}>
            Try again
          </Button>
        </ErrorAlert>
      )
    }

    if (!bill.data) {
      return (
        <div className="erp-table-state" role="status">
          <Spinner size="sm" aria-hidden="true" />
          <span>Loading…</span>
        </div>
      )
    }

    return (
      <>
        <BillDocument bill={bill.data} />
        {isSubmitted && <JournalPreview preview={preview} />}
        {isSubmitted && (
          <div className="erp-summary">
            <div className="erp-total">
              <span className="erp-total-label">Total</span>
              <span className="erp-total-value">{formatAmount(bill.data.totalAmount)}</span>
            </div>
            <div className="d-flex flex-wrap justify-content-end gap-2 ms-auto">
              <Button variant="outline-secondary" onClick={() => open('return')}>
                Return
              </Button>
              <Button variant="outline-danger" onClick={() => open('reject')}>
                Reject
              </Button>
              <Button variant="success" className="px-4" onClick={() => open('accept')}>
                Accept
              </Button>
            </div>
          </div>
        )}
        {!isSubmitted && (
          <Link to={listPath} className="btn btn-primary">
            Back to bills awaiting verification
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
        kicker="Bill verification"
        title={`Supplier bill ${bill.data?.supplierBillNo ?? ''}`.trim()}
        lead={bill.data?.supplierName}
        actions={<StatusBadge status={bill.data?.status} />}
      />
      {renderBody()}

      {dialog === 'accept' && (
        <ConfirmDialog
          title="Accept supplier bill"
          confirmLabel="Accept bill"
          confirmVariant="success"
          isBusy={verify.isPending}
          errorMessages={verify.error?.messages}
          onConfirm={() => decide('accept')}
          onCancel={() => setDialog(null)}
        >
          <p className="mb-0">Accept and create BV voucher for senior approval?</p>
        </ConfirmDialog>
      )}
      {(dialog === 'reject' || dialog === 'return') && (
        <ReasonDialog
          action={dialog}
          isSubmitting={verify.isPending}
          errorMessages={verify.error?.messages}
          onSubmit={(reason) => decide(dialog, reason)}
          onClose={() => setDialog(null)}
        />
      )}
    </div>
  )
}

export default function BillReviewPage() {
  useDocumentTitle('Bill verification')

  const { id } = useParams()
  const location = useLocation()

  return (
    <Review
      key={location.key}
      billId={Number(id)}
      listPath={`/bill-verification${location.state?.listSearch ?? ''}`}
    />
  )
}
