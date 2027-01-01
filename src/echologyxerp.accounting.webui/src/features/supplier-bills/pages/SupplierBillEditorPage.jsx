import { Button, Spinner } from 'react-bootstrap'
import { Link, useLocation, useParams } from 'react-router'
import { useSuppliers } from '@/features/suppliers'
import ErrorAlert from '@/shared/components/ErrorAlert'
import PageHeader from '@/shared/components/PageHeader'
import StatusBadge from '@/shared/components/StatusBadge'
import { useDocumentTitle } from '@/shared/hooks/useDocumentTitle'
import BillDocument from '../components/BillDocument'
import BillEditor from '../components/BillEditor'
import { BILL_STATUS, isEditable } from '../model/billRules'
import { useBill } from '../model/useSupplierBills'
import './supplierBills.css'

function SupplierBill({ billId, listPath }) {
  const isNew = billId === 0
  const isValid = Number.isInteger(billId) && billId >= 0
  const bill = useBill(isValid ? billId : 0)
  const suppliers = useSuppliers()

  const renderBody = () => {
    if (!isValid) return <ErrorAlert messages={['Supplier bill not found.']} />

    // Read-only bills need no supplier list.
    if (bill.data && !isEditable(bill.data.status)) return <BillDocument bill={bill.data} />

    const failed = [bill, suppliers].find((query) => query.error && !query.data)
    if (failed) {
      return (
        <ErrorAlert messages={failed.error.messages}>
          <Button variant="outline-danger" size="sm" className="mt-2" onClick={() => failed.refetch()}>
            Try again
          </Button>
        </ErrorAlert>
      )
    }

    if ((!isNew && !bill.data) || !suppliers.data) {
      return (
        <div className="erp-table-state" role="status">
          <Spinner size="sm" aria-hidden="true" />
          <span>Loading…</span>
        </div>
      )
    }

    const options = suppliers.data.map((each) => ({ id: each.supplierID, name: each.supplierName }))
    const saved = bill.data
    // The saved supplier stays selectable even if it is no longer active, as on the old page.
    if (saved && !options.some((option) => option.id === saved.supplierId)) {
      options.push({ id: saved.supplierId, name: saved.supplierName || `Supplier #${saved.supplierId}` })
    }

    return <BillEditor bill={saved ?? null} suppliers={options} listPath={listPath} />
  }

  return (
    <div className="erp-doc">
      <Link to={listPath} className="erp-back">
        <span aria-hidden="true">← </span>Back to list
      </Link>
      <PageHeader
        kicker="Operations"
        title={isNew ? 'New supplier bill' : `Supplier bill ${bill.data?.supplierBillNo ?? ''}`.trim()}
        actions={<StatusBadge status={isNew ? BILL_STATUS.draft : bill.data?.status} />}
      />
      {renderBody()}
    </div>
  )
}

export default function SupplierBillEditorPage() {
  useDocumentTitle('Supplier bill')

  const { id } = useParams()
  const location = useLocation()

  // A new visit gets a new form, even for the same bill.
  return (
    <SupplierBill
      key={location.key}
      billId={id === undefined ? 0 : Number(id)}
      listPath={`/supplier-bills${location.state?.listSearch ?? ''}`}
    />
  )
}
