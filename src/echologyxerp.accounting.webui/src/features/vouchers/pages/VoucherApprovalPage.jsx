import { useState } from 'react'
import { Button, Card } from 'react-bootstrap'
import { Link, useLocation } from 'react-router'
import { VoucherPdfButton } from '@/features/reports'
import DataTable from '@/shared/components/DataTable'
import PageHeader from '@/shared/components/PageHeader'
import Pager from '@/shared/components/Pager'
import SearchFilters from '@/shared/components/SearchFilters'
import { useDocumentTitle } from '@/shared/hooks/useDocumentTitle'
import { useListSearch } from '@/shared/hooks/useListSearch'
import VoucherDecision from '../components/VoucherDecision'
import { FILTER_FIELDS, FILTERS, toSearchParams, voucherColumns } from '../model/voucherColumns'
import { PAGE_SIZE, useDecideVoucher, useVoucherSearch } from '../model/useVouchers'
import { VOUCHER_STATUS } from '../model/voucherRules'
import './vouchers.css'

export default function VoucherApprovalPage() {
  useDocumentTitle('Voucher approval')

  const location = useLocation()
  const { page, values, show } = useListSearch(FILTERS)
  const { data, isPending, error, refetch } = useVoucherSearch(
    { ...toSearchParams(values), voucherStatus: VOUCHER_STATUS.submitted },
    page,
  )
  const decide = useDecideVoucher()
  const [decision, setDecision] = useState(null)

  const linkState = { listSearch: location.search }

  const search = (next, nextPage = 1) => {
    if (show(next, nextPage)) refetch()
  }

  const open = (voucher, action) => {
    decide.reset()
    setDecision({ voucher, action })
  }

  const columns = [
    ...voucherColumns(linkState),
    { key: 'description', header: 'Narration' },
    {
      key: 'actions',
      header: 'Actions',
      className: 'text-end text-nowrap',
      render: (voucher) => (
        <span className="d-inline-flex gap-1">
          <Link
            to={String(voucher.voucherId)}
            state={linkState}
            className="btn btn-primary btn-sm"
            aria-label={`Review voucher ${voucher.postNo}`}
          >
            Review
          </Link>
          <VoucherPdfButton voucherId={voucher.voucherId} postNo={voucher.postNo} />
          <Button
            variant="outline-success"
            size="sm"
            aria-label={`Approve voucher ${voucher.postNo}`}
            onClick={() => open(voucher, 'approve')}
          >
            Approve
          </Button>
          <Button
            variant="outline-danger"
            size="sm"
            aria-label={`Reject voucher ${voucher.postNo}`}
            onClick={() => open(voucher, 'reject')}
          >
            Reject
          </Button>
        </span>
      ),
    },
  ]

  return (
    <div className="erp-doc">
      <PageHeader
        kicker="Operations"
        title="Voucher approval"
        lead="Submitted vouchers waiting for your decision."
        actions={
          <Button variant="outline-secondary" onClick={() => refetch()}>
            Refresh
          </Button>
        }
      />

      <Card className="erp-card mb-3">
        <Card.Body>
          <SearchFilters
            key={location.search}
            label="Search submitted vouchers"
            fields={FILTER_FIELDS}
            values={values}
            onSearch={search}
            onReset={() => search({})}
          />
        </Card.Body>
      </Card>

      <Card className="erp-card">
        <Card.Body className="erp-doc-table">
          <DataTable
            label="Vouchers awaiting approval"
            columns={columns}
            rows={data?.items}
            rowKey="voucherId"
            isLoading={isPending}
            error={error}
            onRetry={refetch}
            emptyMessage={
              page > 1 ? 'No more vouchers. Go back to the previous page.' : 'No vouchers pending approval.'
            }
          />
          <Pager page={page} pageSize={PAGE_SIZE} total={data?.total ?? 0} onChange={(next) => search(values, next)} />
        </Card.Body>
      </Card>

      {decision && (
        <VoucherDecision
          voucher={decision.voucher}
          amount={decision.voucher.totalAmount}
          action={decision.action}
          decide={decide}
          onClose={() => setDecision(null)}
        />
      )}
    </div>
  )
}
