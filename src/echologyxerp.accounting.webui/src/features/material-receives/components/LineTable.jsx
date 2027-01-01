import { Button, Table } from 'react-bootstrap'
import { formatAmount } from '@/shared/lib/money'

export default function LineTable({ lines, editingId, disabled, onEdit, onDelete }) {
  if (lines.length === 0) {
    return (
      <div className="erp-empty">
        <p className="erp-empty-title">No lines yet</p>
        <p className="mb-0">Search for an item above to add the first one.</p>
      </div>
    )
  }

  // Most items have no unit, so the column is shown only when there is something in it.
  const showUom = lines.some((line) => line.uom)

  return (
    <Table responsive hover size="sm" className="align-middle mb-0 erp-doc-table" aria-label="Item lines">
      <thead>
        <tr>
          <th scope="col">Item</th>
          {showUom && <th scope="col">UOM</th>}
          <th scope="col" className="text-end">
            Qty
          </th>
          <th scope="col" className="text-end">
            Rate
          </th>
          <th scope="col" className="text-end">
            Amount
          </th>
          <th scope="col" className="text-end">
            Actions
          </th>
        </tr>
      </thead>
      <tbody>
        {lines.map((line) => (
          <tr
            key={line.materialReceiveTempDetailId}
            className={line.materialReceiveTempDetailId === editingId ? 'erp-row-highlight' : undefined}
          >
            <td>
              <span className="d-block">{line.itemName}</span>
              <span className="mrr-item-code">{line.itemCode}</span>
            </td>
            {showUom && <td>{line.uom}</td>}
            <td className="text-end erp-num">{formatAmount(line.quantity)}</td>
            <td className="text-end erp-num">{formatAmount(line.rate)}</td>
            <td className="text-end erp-num fw-semibold">{formatAmount(line.amount)}</td>
            <td className="text-end text-nowrap">
              <Button
                variant="link"
                size="sm"
                disabled={disabled}
                aria-label={`Edit ${line.itemName}`}
                onClick={() => onEdit(line)}
              >
                Edit
              </Button>
              <Button
                variant="link"
                size="sm"
                className="text-danger"
                disabled={disabled}
                aria-label={`Delete ${line.itemName}`}
                onClick={() => onDelete(line)}
              >
                Delete
              </Button>
            </td>
          </tr>
        ))}
      </tbody>
    </Table>
  )
}
