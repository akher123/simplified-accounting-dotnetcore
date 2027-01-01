import { Button, Card } from 'react-bootstrap'
import { Link, useLocation } from 'react-router'
import DataTable from '@/shared/components/DataTable'
import PageHeader from '@/shared/components/PageHeader'
import PrevNextPager from '@/shared/components/PrevNextPager'
import SearchFilters from '@/shared/components/SearchFilters'
import { useDocumentTitle } from '@/shared/hooks/useDocumentTitle'
import { useListSearch } from '@/shared/hooks/useListSearch'
import { formatDate } from '@/shared/lib/date'
import { formatAmount } from '@/shared/lib/money'
import { BILL_STATUS } from '../model/billRules'
import { PAGE_SIZE, useBillSearch } from '../model/useSupplierBills'
import './supplierBills.css'

const FILTERS = ['bill', 'date']

const FIELDS = [
  { name: 'bill', label: 'Bill no', maxLength: 20 },
  { name: 'date', label: 'Bill date', type: 'date' },
]

export default function BillVerificationPage() {
  useDocumentTitle('Bill verification')

  const location = useLocation()
  const { page, values, show } = useListSearch(FILTERS)
  const { data, isPending, error, refetch } = useBillSearch(
    { searchBillNo: values.bill.trim(), searchBillDate: values.date, status: BILL_STATUS.submitted },
    page,
  )

  const linkState = { listSearch: location.search }

  const search = (next, nextPage = 1) => {
    if (show(next, nextPage)) refetch()
  }

  const columns = [
    {
      key: 'supplierBillNo',
      header: 'Bill no',
      render: (bill) => (
        <Link className="fw-semibold erp-num" to={String(bill.supplierBillId)} state={linkState}>
          {bill.supplierBillNo}
        </Link>
      ),
    },
    { key: 'supplierName', header: 'Supplier' },
    { key: 'billDate', header: 'Date', className: 'text-nowrap erp-num', render: (bill) => formatDate(bill.billDate) },
    {
      key: 'totalAmount',
      header: 'Amount',
      className: 'text-end erp-num',
      render: (bill) => formatAmount(bill.totalAmount),
    },
    { key: 'remarks', header: 'Remarks' },
    {
      key: 'actions',
      header: 'Actions',
      className: 'text-end',
      render: (bill) => (
        <Link
          to={String(bill.supplierBillId)}
          state={linkState}
          className="btn btn-primary btn-sm"
          aria-label={`Review bill ${bill.supplierBillNo}`}
        >
          Review
        </Link>
      ),
    },
  ]

  return (
    <div className="erp-doc">
      <PageHeader
        kicker="Operations"
        title="Bill verification"
        lead="Submitted bills waiting for your decision."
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
            label="Search submitted bills"
            fields={FIELDS}
            values={values}
            onSearch={search}
            onReset={() => search({})}
          />
        </Card.Body>
      </Card>

      <Card className="erp-card">
        <Card.Body className="erp-doc-table">
          <DataTable
            label="Bills awaiting verification"
            columns={columns}
            rows={data}
            rowKey="supplierBillId"
            isLoading={isPending}
            error={error}
            onRetry={refetch}
            emptyMessage={
              page > 1 ? 'No more bills. Go back to the previous page.' : 'No bills awaiting verification.'
            }
          />
          <PrevNextPager
            page={page}
            hasNext={data?.length === PAGE_SIZE}
            onChange={(next) => search(values, next)}
          />
        </Card.Body>
      </Card>
    </div>
  )
}
