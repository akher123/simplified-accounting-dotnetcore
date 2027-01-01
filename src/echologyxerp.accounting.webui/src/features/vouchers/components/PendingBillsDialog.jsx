import { useId } from 'react'
import { Button, Modal, Table } from 'react-bootstrap'
import { formatDate } from '@/shared/lib/date'
import { formatAmount } from '@/shared/lib/money'
import { remainingOf } from '../model/voucherRules'

/** The approved bills of one account that still have something to pay. */
export default function PendingBillsDialog({ bills, draftLines, savedLines, onSelect, onClose }) {
  const titleId = useId()
  const [first] = bills

  return (
    <Modal show onHide={onClose} size="lg" scrollable aria-labelledby={titleId}>
      <Modal.Header closeButton>
        <div>
          <Modal.Title as="h2" id={titleId} className="h5 mb-0">
            Pending bills
          </Modal.Title>
          <p className="erp-modal-subtitle">
            {first.accountCode} to {first.accountName}
          </p>
        </div>
      </Modal.Header>
      <Modal.Body>
        <Table responsive hover size="sm" className="align-middle mb-0 erp-doc-table" aria-label="Pending bills">
          <thead>
            <tr>
              <th scope="col">Ref no</th>
              <th scope="col">Bill no</th>
              <th scope="col">Date</th>
              <th scope="col" className="text-end">
                Bill amount
              </th>
              <th scope="col" className="text-end">
                Balance
              </th>
              <th scope="col" className="text-end">
                <span className="visually-hidden">Select</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {bills.map((bill) => {
              const remaining = remainingOf(bill, draftLines, savedLines)

              return (
                <tr key={bill.billKey}>
                  <td className="erp-num fw-semibold">{bill.billReferenceNo}</td>
                  <td>
                    {bill.billNo || '—'}
                    <span className="d-block erp-muted">{bill.description}</span>
                  </td>
                  <td className="text-nowrap erp-num">{formatDate(bill.postDate)}</td>
                  <td className="text-end erp-num">{formatAmount(bill.billAmount, 2)}</td>
                  <td className="text-end erp-num fw-semibold">{formatAmount(Math.max(remaining, 0), 2)}</td>
                  <td className="text-end">
                    {remaining > 0 ? (
                      <Button
                        size="sm"
                        aria-label={`Select bill ${bill.billReferenceNo}`}
                        onClick={() => onSelect(bill, remaining)}
                      >
                        Select
                      </Button>
                    ) : (
                      <span className="erp-muted text-nowrap">On this voucher</span>
                    )}
                  </td>
                </tr>
              )
            })}
          </tbody>
        </Table>
      </Modal.Body>
    </Modal>
  )
}
