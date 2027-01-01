import { Button, Card, Spinner, Table } from 'react-bootstrap'
import ErrorAlert from '@/shared/components/ErrorAlert'
import Fact from '@/shared/components/Fact'
import { formatDate, formatUtcDateTime } from '@/shared/lib/date'
import { formatAmount } from '@/shared/lib/money'
import { useBillLines } from '../model/useSupplierBills'
import { accountLabel, sumAmounts } from '../model/billRules'
import BillNotice from './BillNotice'
import BillProgress from './BillProgress'

/** A number with its date under it. */
const Stacked = ({ value, date }) => (
  <>
    <span className="d-block">{value || '—'}</span>
    <span className="erp-muted">{formatDate(date)}</span>
  </>
)

function Lines({ lines }) {
  return (
    <Table responsive hover size="sm" className="align-middle mb-0 erp-doc-table" aria-label="Linked receipts">
      <thead>
        <tr>
          <th scope="col">MRR</th>
          <th scope="col">Receive</th>
          <th scope="col">Invoice</th>
          <th scope="col">Store (GL)</th>
          <th scope="col">PO</th>
          <th scope="col" className="text-end">
            Amount
          </th>
        </tr>
      </thead>
      <tbody>
        {lines.map((line) => (
          <tr key={line.supplierBillDetailId}>
            <td className="fw-semibold erp-num">{line.mrrNo}</td>
            <td>
              <Stacked value={line.receiveNo} date={line.receiveDate} />
            </td>
            <td>
              <Stacked value={line.invoiceNo} date={line.invoiceDate} />
            </td>
            <td>{accountLabel(line) || '—'}</td>
            <td>{line.poNo}</td>
            <td className="text-end erp-num fw-semibold">{formatAmount(line.amount)}</td>
          </tr>
        ))}
        {lines.length === 0 && (
          <tr>
            <td colSpan={6} className="text-center text-muted py-3">
              No MRR lines.
            </td>
          </tr>
        )}
      </tbody>
      {lines.length > 1 && (
        <tfoot>
          <tr>
            <th scope="row" colSpan={5} className="text-end">
              Total
            </th>
            <td className="text-end erp-num fw-bold">{formatAmount(sumAmounts(lines, 'amount'))}</td>
          </tr>
        </tfoot>
      )}
    </Table>
  )
}

/** A bill that is shown, not edited: where it stands, its header and its receipts. */
export default function BillDocument({ bill }) {
  const lines = useBillLines(bill.supplierBillId)
  const stores = [...new Set((lines.data ?? []).map(accountLabel).filter(Boolean))]

  return (
    <>
      <BillProgress bill={bill} />
      <BillNotice bill={bill} />

      <Card className="erp-card mb-3">
        <Card.Header>
          <h2 className="erp-card-title">Bill summary</h2>
          <span className="sb-amount erp-num">{formatAmount(bill.totalAmount)}</span>
        </Card.Header>
        <Card.Body>
          <dl className="erp-facts">
            <Fact label="Bill no">{bill.supplierBillNo}</Fact>
            <Fact label="Supplier">{bill.supplierName}</Fact>
            <Fact label="Bill date">{formatDate(bill.billDate)}</Fact>
            <Fact label="Submitted">{formatUtcDateTime(bill.submittedDate)}</Fact>
            <Fact label="Verified">{formatUtcDateTime(bill.verifiedDate)}</Fact>
            <Fact label="BV ref">{bill.voucherPostNo}</Fact>
            <Fact label="Store (GL)" wide>
              {stores.join(', ')}
            </Fact>
            <Fact label="Remarks" wide>
              {bill.remarks}
            </Fact>
          </dl>
        </Card.Body>
      </Card>

      <Card className="erp-card mb-3">
        <Card.Header>
          <h2 className="erp-card-title">Linked receipts (MRR)</h2>
          {lines.data && <span className="erp-count">{lines.data.length}</span>}
        </Card.Header>
        <Card.Body>
          {lines.isPending && (
            <div className="erp-table-state" role="status">
              <Spinner size="sm" aria-hidden="true" />
              <span>Loading receipts…</span>
            </div>
          )}
          <ErrorAlert messages={lines.error?.messages}>
            <Button variant="outline-danger" size="sm" className="mt-2" onClick={() => lines.refetch()}>
              Try again
            </Button>
          </ErrorAlert>
          {lines.data && <Lines lines={lines.data} />}
        </Card.Body>
      </Card>
    </>
  )
}
