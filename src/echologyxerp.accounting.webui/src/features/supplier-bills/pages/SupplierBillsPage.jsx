import { Card } from 'react-bootstrap'
import { Link, useLocation, useSearchParams } from 'react-router'
import { useSuppliers } from '@/features/suppliers'
import DataTable from '@/shared/components/DataTable'
import PageHeader from '@/shared/components/PageHeader'
import PrevNextPager from '@/shared/components/PrevNextPager'
import SearchFilters from '@/shared/components/SearchFilters'
import StatusBadge from '@/shared/components/StatusBadge'
import StatusTabs from '@/shared/components/StatusTabs'
import { useDocumentTitle } from '@/shared/hooks/useDocumentTitle'
import { useListSearch } from '@/shared/hooks/useListSearch'
import { formatDate, fromUtc } from '@/shared/lib/date'
import { formatAmount } from '@/shared/lib/money'
import { BILL_STATUS, isEditable } from '../model/billRules'
import { PAGE_SIZE, useBillSearch } from '../model/useSupplierBills'
import './supplierBills.css'

const FILTERS = ['bill', 'supplier', 'date']

export default function SupplierBillsPage() {
  useDocumentTitle('Supplier bills')

  const location = useLocation()
  const [searchParams] = useSearchParams()
  const status = searchParams.get('status') ?? ''
  const { page, values, show } = useListSearch(FILTERS)
  const suppliers = useSuppliers()
  const { data, isPending, error, refetch } = useBillSearch(
    {
      searchBillNo: values.bill.trim(),
      supplierId: values.supplier,
      searchBillDate: values.date,
      status,
    },
    page,
  )

  // Carried to the editor, so that "back" returns to the same search.
  const linkState = { listSearch: location.search }

  const search = (next, { nextPage = 1, nextStatus = status } = {}) => {
    if (show(next, nextPage, { status: nextStatus })) refetch()
  }

  const fields = [
    { name: 'bill', label: 'Bill no', maxLength: 20 },
    {
      name: 'supplier',
      label: 'Supplier',
      options: [
        { value: '', label: 'All suppliers' },
        ...(suppliers.data ?? []).map((each) => ({ value: String(each.supplierID), label: each.supplierName })),
      ],
    },
    { name: 'date', label: 'Bill date', type: 'date' },
  ]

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
    { key: 'status', header: 'Status', render: (bill) => <StatusBadge status={bill.status} /> },
    { key: 'voucherPostNo', header: 'BV ref', className: 'erp-num' },
    { key: 'voucherStatus', header: 'Voucher', render: (bill) => <StatusBadge status={bill.voucherStatus} /> },
    {
      key: 'postedDate',
      header: 'Posted',
      className: 'text-nowrap erp-num',
      render: (bill) => formatDate(fromUtc(bill.postedDate)),
    },
    {
      key: 'actions',
      header: 'Actions',
      className: 'text-end',
      render: (bill) => {
        const action = isEditable(bill.status) ? 'Edit' : 'View'

        return (
          <Link
            to={String(bill.supplierBillId)}
            state={linkState}
            className="btn btn-outline-primary btn-sm"
            aria-label={`${action} bill ${bill.supplierBillNo}`}
          >
            {action}
          </Link>
        )
      },
    },
  ]

  return (
    <div className="erp-doc">
      <PageHeader
        kicker="Operations"
        title="Supplier bills"
        lead="Bill the goods you received, then send the bill for verification."
        actions={
          <Link to="new" state={linkState} className="btn btn-primary">
            New bill
          </Link>
        }
      />

      <StatusTabs
        statuses={Object.values(BILL_STATUS)}
        value={status}
        onChange={(next) => search(values, { nextStatus: next })}
      />

      <Card className="erp-card mb-3">
        <Card.Body>
          <SearchFilters
            key={location.search}
            label="Search supplier bills"
            fields={fields}
            values={values}
            onSearch={search}
            onReset={() => search({}, { nextStatus: '' })}
          />
        </Card.Body>
      </Card>

      <Card className="erp-card">
        <Card.Body className="erp-doc-table">
          <DataTable
            label="Supplier bills"
            columns={columns}
            rows={data}
            rowKey="supplierBillId"
            isLoading={isPending}
            error={error}
            onRetry={refetch}
            emptyMessage={page > 1 ? 'No more bills. Go back to the previous page.' : 'No supplier bills found.'}
          />
          <PrevNextPager
            page={page}
            hasNext={data?.length === PAGE_SIZE}
            onChange={(next) => search(values, { nextPage: next })}
          />
        </Card.Body>
      </Card>
    </div>
  )
}
