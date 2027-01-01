import { useState } from 'react'
import { Button, Card } from 'react-bootstrap'
import { Link, useLocation, useSearchParams } from 'react-router'
import { VoucherPdfButton } from '@/features/reports'
import { useAuth } from '@/shared/auth'
import DataTable from '@/shared/components/DataTable'
import ErrorAlert from '@/shared/components/ErrorAlert'
import PageHeader from '@/shared/components/PageHeader'
import Pager from '@/shared/components/Pager'
import SearchFilters from '@/shared/components/SearchFilters'
import StatusBadge from '@/shared/components/StatusBadge'
import StatusTabs from '@/shared/components/StatusTabs'
import { useDocumentTitle } from '@/shared/hooks/useDocumentTitle'
import { useListMutation } from '@/shared/hooks/useListMutation'
import { useListSearch } from '@/shared/hooks/useListSearch'
import { clearDraftLines } from '../api/vouchers.api'
import { draftName, draftPath, readDraft, removeDraft } from '../model/draftStore'
import { FILTER_FIELDS, FILTERS, toSearchParams, voucherColumns } from '../model/voucherColumns'
import { PAGE_SIZE, useVoucherSearch, voucherKeys } from '../model/useVouchers'
import { VOUCHER_STATUS } from '../model/voucherRules'
import './vouchers.css'

/** Unsaved work left behind earlier. */
function DraftBanner() {
  const { user } = useAuth()
  const [draft, setDraft] = useState(() => readDraft(user.userId))

  const discard = useListMutation(async () => {
    await clearDraftLines()
    removeDraft(user.userId)
  }, voucherKeys.draft)

  if (!draft?.dirty) return null

  return (
    <div className="erp-banner" role="status">
      <span>
        You have unsaved changes to <strong>{draftName(draft)}</strong>.
      </span>
      <span className="d-flex gap-2">
        <Link to={draftPath(draft)} className="btn btn-primary btn-sm">
          Continue
        </Link>
        <Button
          variant="outline-secondary"
          size="sm"
          disabled={discard.isPending}
          onClick={() => discard.mutate(undefined, { onSuccess: () => setDraft(null) })}
        >
          Discard
        </Button>
      </span>
      <ErrorAlert messages={discard.error?.messages} className="w-100 mb-0" />
    </div>
  )
}

export default function VouchersPage() {
  useDocumentTitle('Vouchers')

  const canEnter = useAuth().can('voucherEntry')
  const location = useLocation()
  const [searchParams] = useSearchParams()
  const status = searchParams.get('status') ?? ''
  const { page, values, show } = useListSearch(FILTERS)
  const { data, isPending, error, refetch } = useVoucherSearch(
    { ...toSearchParams(values), voucherStatus: status },
    page,
  )

  // Carried to the editor, so that "back" returns to the same search.
  const linkState = { listSearch: location.search }

  const search = (next, { nextPage = 1, nextStatus = status } = {}) => {
    if (show(next, nextPage, { status: nextStatus })) refetch()
  }

  const columns = [
    ...voucherColumns(linkState),
    {
      key: 'voucherStatus',
      header: 'Status',
      render: (voucher) => (
        <>
          <StatusBadge status={voucher.voucherStatus} />
          {voucher.voucherStatus === VOUCHER_STATUS.rejected && voucher.rejectionReason && (
            <span className="d-block erp-muted v-reason">{voucher.rejectionReason}</span>
          )}
        </>
      ),
    },
    {
      key: 'actions',
      header: 'Actions',
      className: 'text-end text-nowrap',
      render: (voucher) => {
        const action = !canEnter || voucher.voucherStatus === VOUCHER_STATUS.approved ? 'View' : 'Open'

        return (
          <span className="d-inline-flex gap-1">
            <Link
              to={String(voucher.voucherId)}
              state={linkState}
              className="btn btn-outline-primary btn-sm"
              aria-label={`${action} voucher ${voucher.postNo}`}
            >
              {action}
            </Link>
            <VoucherPdfButton voucherId={voucher.voucherId} postNo={voucher.postNo} />
          </span>
        )
      },
    },
  ]

  return (
    <div className="erp-doc">
      <PageHeader
        kicker="Operations"
        title="Accounting vouchers"
        lead="Enter vouchers and pay bills. A saved voucher waits for a senior accountant or administrator to approve it."
        actions={
          canEnter && (
            <Link to="new" state={linkState} className="btn btn-primary">
              New voucher
            </Link>
          )
        }
      />

      {canEnter && <DraftBanner />}

      <StatusTabs
        statuses={Object.values(VOUCHER_STATUS)}
        value={status}
        onChange={(next) => search(values, { nextStatus: next })}
      />

      <Card className="erp-card mb-3">
        <Card.Body>
          <SearchFilters
            key={location.search}
            label="Search vouchers"
            fields={FILTER_FIELDS}
            values={values}
            onSearch={search}
            onReset={() => search({}, { nextStatus: '' })}
          />
        </Card.Body>
      </Card>

      <Card className="erp-card">
        <Card.Body className="erp-doc-table">
          <DataTable
            label="Vouchers"
            columns={columns}
            rows={data?.items}
            rowKey="voucherId"
            isLoading={isPending}
            error={error}
            onRetry={refetch}
            emptyMessage={page > 1 ? 'No more vouchers. Go back to the previous page.' : 'No vouchers found.'}
          />
          <Pager
            page={page}
            pageSize={PAGE_SIZE}
            total={data?.total ?? 0}
            onChange={(next) => search(values, { nextPage: next })}
          />
        </Card.Body>
      </Card>
    </div>
  )
}
