import { useQuery } from '@tanstack/react-query'
import { useEffect, useState } from 'react'
import { Alert, Button, Card, Spinner } from 'react-bootstrap'
import { Link, useLocation, useParams } from 'react-router'
import { useCostCenters } from '@/features/cost-centers'
import { useCurrencies } from '@/features/currencies'
import { usePaymentModes } from '@/features/payment-modes'
import { useVoucherTypes } from '@/features/voucher-types'
import { useAuth } from '@/shared/auth'
import ErrorAlert from '@/shared/components/ErrorAlert'
import PageHeader from '@/shared/components/PageHeader'
import StatusBadge from '@/shared/components/StatusBadge'
import { useDocumentTitle } from '@/shared/hooks/useDocumentTitle'
import { getVoucher } from '../api/vouchers.api'
import VoucherDocument from '../components/VoucherDocument'
import VoucherEditor from '../components/VoucherEditor'
import VoucherProgress from '../components/VoucherProgress'
import { draftName, draftPath, readDraft, removeDraft } from '../model/draftStore'
import { useOpenDraft, useVoucherLines } from '../model/useVouchers'
import { paysBill, VOUCHER_STATUS } from '../model/voucherRules'
import './vouchers.css'

const Loading = () => (
  <div className="erp-table-state" role="status">
    <Spinner size="sm" aria-hidden="true" />
    <span>Loading…</span>
  </div>
)

function Failure({ query }) {
  return (
    <ErrorAlert messages={query.error.messages}>
      <Button variant="outline-danger" size="sm" className="mt-2" onClick={() => query.refetch()}>
        Try again
      </Button>
    </ErrorAlert>
  )
}

/** The form of a new voucher, or of a saved one that is not approved. */
function Entry({ voucherId, voucher, visit, listPath }) {
  const { user } = useAuth()

  // Unsaved work on a different voucher is not replaced without asking.
  const [otherDraft, setOtherDraft] = useState(() => {
    const draft = readDraft(user.userId)
    return draft?.dirty && draft.voucherId !== voucherId ? draft : null
  })
  const opened = useOpenDraft({ userId: user.userId, voucherId, visit, enabled: !otherDraft })
  const types = useVoucherTypes()
  const paymentModes = usePaymentModes()
  const costCenters = useCostCenters()
  const currencies = useCurrencies()

  if (otherDraft) {
    const discard = () => {
      removeDraft(user.userId)
      setOtherDraft(null)
    }

    return (
      <Card className="erp-card">
        <Card.Body>
          <h2 className="h5">You have unsaved changes</h2>
          <p>
            Only one voucher can be in progress. Your changes to <strong>{draftName(otherDraft)}</strong> are not
            saved yet.
          </p>
          <div className="d-flex flex-wrap gap-2">
            <Link to={draftPath(otherDraft)} className="btn btn-primary">
              Continue those changes
            </Link>
            <Button variant="outline-danger" onClick={discard}>
              Discard them
            </Button>
          </div>
        </Card.Body>
      </Card>
    )
  }

  const queries = [opened, types, paymentModes, costCenters, currencies]
  const failed = queries.find((query) => query.error && !query.data)
  if (failed) return <Failure query={failed} />
  if (queries.some((query) => !query.data)) return <Loading />

  return (
    <>
      {voucher && <VoucherProgress voucher={voucher} isEditing />}
      <VoucherEditor
        userId={user.userId}
        draft={opened.data}
        voucher={voucher}
        types={types.data}
        paymentModes={paymentModes.data}
        costCenters={costCenters.data}
        currencies={currencies.data}
        listPath={listPath}
      />
    </>
  )
}

/**
 * A voucher this user cannot change. Drops unsaved changes to it, left from before it was approved
 * or began to pay a bill.
 */
function ReadOnly({ voucher }) {
  const { user } = useAuth()

  useEffect(() => {
    if (readDraft(user.userId)?.voucherId === voucher.voucherId) removeDraft(user.userId)
  }, [user.userId, voucher.voucherId])

  return <VoucherDocument voucher={voucher} />
}

/** The form, unless the voucher pays a bill: that takes the right to pay bills. */
function UnlessItPays({ voucher, children }) {
  const lines = useVoucherLines(voucher.voucherId)
  const types = useVoucherTypes()

  const failed = [lines, types].find((query) => query.error && !query.data)
  if (failed) return <Failure query={failed} />
  // Lines kept from an earlier visit are not trusted: a payment may have been added since.
  if (!lines.isFetchedAfterMount || !types.data) return <Loading />

  const type = types.data.find((each) => each.voucherTypeId === voucher.voucherTypeId)
  if (!paysBill(voucher, lines.data, type?.typeCode)) return children

  return (
    <>
      <Alert variant="info" role="status">
        This voucher pays a bill, so only an account manager or administrator can change it.
      </Alert>
      <ReadOnly voucher={voucher} />
    </>
  )
}

function Screen({ voucherId, visit, listPath }) {
  const { can } = useAuth()
  const canEnter = can('voucherEntry')
  const canPay = can('billPayment')
  const isValid = Number.isInteger(voucherId) && voucherId >= 0
  // Read once per visit: saving or deleting must not swap the screen under the user.
  const saved = useQuery({
    queryKey: ['voucher-visit', voucherId, visit],
    queryFn: async ({ signal }) => (await getVoucher(voucherId, { signal })) ?? null,
    enabled: isValid && voucherId > 0,
    gcTime: 0,
    staleTime: Infinity,
    refetchOnReconnect: false,
  })
  const voucher = saved.data ?? null
  const isApproved = voucher?.voucherStatus === VOUCHER_STATUS.approved

  const title = () => {
    if (voucherId === 0) return 'New voucher'
    return voucher ? `Voucher ${voucher.voucherNo}` : 'Voucher'
  }

  const renderBody = () => {
    if (!isValid || saved.data === null) return <ErrorAlert messages={['Voucher not found.']} />
    if (voucherId > 0 && saved.error && !saved.data) return <Failure query={saved} />
    if (voucherId > 0 && !voucher) return <Loading />
    // A new voucher is reached by those who can enter one only; see the routes.
    if (isApproved || voucher?.isFromSupplierBill || (voucher && !canEnter)) return <ReadOnly voucher={voucher} />

    const entry = <Entry voucherId={voucherId} voucher={voucher} visit={visit} listPath={listPath} />
    return voucher && !canPay ? <UnlessItPays voucher={voucher}>{entry}</UnlessItPays> : entry
  }

  const readOnlyReason = () => {
    if (isApproved) return 'Approved vouchers cannot be edited.'
    if (voucher?.isFromSupplierBill) return 'This voucher comes from a supplier bill, so it cannot be edited or deleted.'
    return canEnter ? undefined : 'Your role can view vouchers but not change them.'
  }

  return (
    <div className="erp-doc">
      <Link to={listPath} className="erp-back">
        <span aria-hidden="true">← </span>Back to list
      </Link>
      <PageHeader
        kicker="Accounting vouchers"
        title={title()}
        lead={readOnlyReason()}
        actions={<StatusBadge status={voucher?.voucherStatus} />}
      />
      {renderBody()}
    </div>
  )
}

export default function VoucherEditorPage() {
  useDocumentTitle('Vouchers')

  const { id } = useParams()
  const location = useLocation()

  // A new visit gets a new editor, even for the same voucher.
  return (
    <Screen
      key={location.key}
      visit={location.key}
      voucherId={id === undefined ? 0 : Number(id)}
      listPath={`/vouchers${location.state?.listSearch ?? ''}`}
    />
  )
}
