import { Button, Table } from 'react-bootstrap'
import { formatAmount } from '@/shared/lib/money'
import { accountLabel, sumAmounts } from '../model/voucherRules'

const lineId = (line) => line.voucherTempLineId ?? line.voucherLineId

/** A typed bill number, else the reference of the bill voucher being paid. */
function BillCell({ line, postNo }) {
  const reference = line.billReferenceNo && line.billReferenceNo !== postNo ? line.billReferenceNo : ''

  if (!line.billNo && !reference) return <span className="erp-muted">—</span>

  return (
    <>
      {line.billNo && <span className="d-block">{line.billNo}</span>}
      {reference && <span className="erp-muted text-nowrap">Pays ref {reference}</span>}
    </>
  )
}

const Money = ({ value }) => (value ? formatAmount(value, 2) : <span className="erp-muted">—</span>)

/** The lines of a voucher. Pass `onEdit` and `onDelete` to make them changeable. */
export default function LineTable({ lines, postNo, editingId, disabled, onEdit, onDelete }) {
  const canChange = Boolean(onEdit)

  return (
    <Table responsive hover size="sm" className="align-middle mb-0 erp-doc-table v-lines" aria-label="Voucher lines">
      <thead>
        <tr>
          <th scope="col">Account head</th>
          <th scope="col">Cost center</th>
          <th scope="col">Bill</th>
          <th scope="col" className="text-end">
            Debit
          </th>
          <th scope="col" className="text-end">
            Credit
          </th>
          {canChange && (
            <th scope="col" className="text-end">
              Actions
            </th>
          )}
        </tr>
      </thead>
      <tbody>
        {lines.map((line, index) => (
          <tr key={lineId(line)} className={editingId === lineId(line) ? 'erp-row-highlight' : undefined}>
            <td>
              <span className="fw-semibold">{accountLabel(line)}</span>
              {line.description && <span className="d-block erp-muted">{line.description}</span>}
            </td>
            <td>{line.costCenterName}</td>
            <td className="erp-num">
              <BillCell line={line} postNo={postNo} />
            </td>
            <td className="text-end erp-num">
              <Money value={line.debitAmount} />
            </td>
            <td className="text-end erp-num">
              <Money value={line.creditAmount} />
            </td>
            {canChange && (
              <td className="text-end text-nowrap">
                <Button
                  variant="outline-primary"
                  size="sm"
                  className="me-1"
                  disabled={disabled}
                  aria-label={`Edit line ${index + 1}`}
                  onClick={() => onEdit(line)}
                >
                  Edit
                </Button>
                <Button
                  variant="outline-danger"
                  size="sm"
                  disabled={disabled}
                  aria-label={`Delete line ${index + 1}`}
                  onClick={() => onDelete(line)}
                >
                  Delete
                </Button>
              </td>
            )}
          </tr>
        ))}
        {lines.length === 0 && (
          <tr>
            <td colSpan={canChange ? 6 : 5} className="text-center text-muted py-3">
              No lines yet.
            </td>
          </tr>
        )}
      </tbody>
      {lines.length > 0 && (
        <tfoot>
          <tr>
            <th scope="row" colSpan={3} className="text-end">
              Total
            </th>
            <td className="text-end erp-num fw-bold">{formatAmount(sumAmounts(lines, 'debitAmount'), 2)}</td>
            <td className="text-end erp-num fw-bold">{formatAmount(sumAmounts(lines, 'creditAmount'), 2)}</td>
            {canChange && <td />}
          </tr>
        </tfoot>
      )}
    </Table>
  )
}
