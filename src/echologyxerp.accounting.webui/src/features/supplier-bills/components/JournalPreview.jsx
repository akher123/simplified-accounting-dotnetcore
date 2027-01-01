import { Alert, Button, Card, Spinner, Table } from 'react-bootstrap'
import ErrorAlert from '@/shared/components/ErrorAlert'
import { formatDate } from '@/shared/lib/date'
import { formatAmount } from '@/shared/lib/money'
import { accountLabel, sumAmounts } from '../model/billRules'

function Journal({ lines }) {
  const debit = sumAmounts(lines, 'debitAmount')
  const credit = sumAmounts(lines, 'creditAmount')
  const isBalanced = debit === credit && debit > 0

  return (
    <>
      <Table responsive hover size="sm" className="align-middle mb-0 erp-doc-table" aria-label="Proposed journal">
        <thead>
          <tr>
            <th scope="col">Type</th>
            <th scope="col">Account</th>
            <th scope="col">Bill no</th>
            <th scope="col">Bill date</th>
            <th scope="col">Description</th>
            <th scope="col" className="text-end">
              Debit
            </th>
            <th scope="col" className="text-end">
              Credit
            </th>
          </tr>
        </thead>
        <tbody>
          {lines.map((line) => (
            <tr key={line.supplierBillDetailId ?? line.lineType}>
              <td className="fw-semibold">{line.lineType}</td>
              {/* Indented credit accounts, as in a printed journal. */}
              <td className={line.lineType === 'Credit' ? 'ps-4' : undefined}>
                {accountLabel(line) || <span className="text-danger">No account</span>}
              </td>
              <td>{line.billNo}</td>
              <td className="text-nowrap erp-num">{formatDate(line.billDate)}</td>
              <td>{line.lineDescription}</td>
              <td className="text-end erp-num">{line.debitAmount ? formatAmount(line.debitAmount, 2) : ''}</td>
              <td className="text-end erp-num">{line.creditAmount ? formatAmount(line.creditAmount, 2) : ''}</td>
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr>
            <th scope="row" colSpan={5} className="text-end">
              Total
            </th>
            <td className="text-end erp-num fw-bold">{formatAmount(debit, 2)}</td>
            <td className="text-end erp-num fw-bold">{formatAmount(credit, 2)}</td>
          </tr>
        </tfoot>
      </Table>
      <p className="text-end mt-2 mb-0">
        <span className={`erp-status erp-status-${isBalanced ? 'success' : 'danger'}`}>
          {isBalanced ? 'Balanced' : 'Out of balance'}
        </span>
      </p>
      {!isBalanced && debit > 0 && (
        <Alert variant="warning" className="mt-2 mb-0">
          Accept will be refused: the lines, each rounded to 2 decimals, do not add up to the bill total. Return the bill
          so that the receipts can be changed.
        </Alert>
      )}
    </>
  )
}

/** The BV voucher that accepting would create. `preview` is its query. */
export default function JournalPreview({ preview }) {
  return (
    <Card className="erp-card mb-3">
      <Card.Header>
        <h2 className="erp-card-title">Proposed journal (BV)</h2>
      </Card.Header>
      <Card.Body>
        <p className="erp-muted">
          Accept creates this voucher as <strong>Submitted</strong> for senior approval. It reaches the ledger after the
          voucher is approved.
        </p>
        {preview.isPending && (
          <div className="erp-table-state" role="status">
            <Spinner size="sm" aria-hidden="true" />
            <span>Loading journal…</span>
          </div>
        )}
        <ErrorAlert messages={preview.error?.messages}>
          <Button variant="outline-danger" size="sm" className="mt-2" onClick={() => preview.refetch()}>
            Try again
          </Button>
        </ErrorAlert>
        {preview.data &&
          (preview.data.length > 0 ? (
            <Journal lines={preview.data} />
          ) : (
            <p className="text-muted mb-0">Journal preview unavailable.</p>
          ))}
      </Card.Body>
    </Card>
  )
}
