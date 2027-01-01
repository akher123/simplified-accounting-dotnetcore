import { useEffect, useRef, useState } from 'react'
import { Button, Col, Form, Row, Table } from 'react-bootstrap'
import FormField from '@/shared/components/FormField'
import PrevNextPager from '@/shared/components/PrevNextPager'
import { formatDate } from '@/shared/lib/date'
import { formatAmount } from '@/shared/lib/money'
import { filterReceives, isBadRange } from '../model/billRules'
import { PAGE_SIZE } from '../model/useSupplierBills'

const NO_FILTER = { text: '', from: '', to: '', selectedOnly: false }

function PageCheckbox({ rows, selected, disabled, onChange }) {
  const ref = useRef(null)
  const picked = rows.filter((row) => selected.has(row.materialReceiveId)).length
  const isAll = rows.length > 0 && picked === rows.length

  useEffect(() => {
    ref.current.indeterminate = picked > 0 && !isAll
  }, [picked, isAll])

  return (
    <Form.Check.Input
      ref={ref}
      type="checkbox"
      aria-label="Select all on this page"
      checked={isAll}
      disabled={disabled || rows.length === 0}
      onChange={() => onChange(rows, !isAll)}
    />
  )
}

/**
 * The supplier's receives that can go on the bill. A supplier can have over a thousand,
 * so they are searched and paged here. `selected` is a Set of ids and is kept by the parent,
 * which is why a filter never loses a tick.
 */
export default function ReceivePicker({ receives, selected, disabled, onChange }) {
  const [filter, setFilter] = useState(NO_FILTER)
  const [page, setPage] = useState(1)

  const matching = filterReceives(receives, filter, selected)
  const lastPage = Math.max(1, Math.ceil(matching.length / PAGE_SIZE))
  const current = Math.min(page, lastPage)
  const rows = matching.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE)
  const hidden = selected.size - matching.filter((row) => selected.has(row.materialReceiveId)).length

  const change = (patch) => {
    setFilter((now) => ({ ...now, ...patch }))
    setPage(1)
  }

  const setPicked = (targets, isPicked) => {
    const next = new Set(selected)
    for (const { materialReceiveId } of targets) {
      if (isPicked) next.add(materialReceiveId)
      else next.delete(materialReceiveId)
    }
    onChange(next)
  }

  const toggle = (row) => setPicked([row], !selected.has(row.materialReceiveId))

  // Enter in a filter box must not save the bill.
  const holdEnter = (event) => {
    if (event.key === 'Enter') event.preventDefault()
  }

  const isFiltered = filter.text || filter.from || filter.to || filter.selectedOnly

  return (
    <>
      <Row className="g-2 align-items-end mb-2" role="search" aria-label="Filter receipts" onKeyDown={holdEnter}>
        <Col md={12} lg={4}>
          <FormField
            label="Find"
            type="search"
            placeholder="MRR, invoice, PO or receive no"
            autoComplete="off"
            value={filter.text}
            onChange={(event) => change({ text: event.target.value })}
          />
        </Col>
        <Col xs={6} md={4} lg={2}>
          <FormField
            label="Receive from"
            type="date"
            value={filter.from}
            onChange={(event) => change({ from: event.target.value })}
          />
        </Col>
        <Col xs={6} md={4} lg={2}>
          <FormField
            label="Receive to"
            type="date"
            value={filter.to}
            onChange={(event) => change({ to: event.target.value })}
          />
        </Col>
        <Col xs={12} md={4} lg={4} className="d-flex flex-wrap align-items-center gap-3 pb-1">
          <Form.Check
            type="switch"
            id="sb-selected-only"
            label="Selected only"
            checked={filter.selectedOnly}
            onChange={(event) => change({ selectedOnly: event.target.checked })}
          />
          {isFiltered && (
            <Button variant="link" size="sm" className="p-0" onClick={() => change(NO_FILTER)}>
              Clear filters
            </Button>
          )}
        </Col>
      </Row>

      {isBadRange(filter.from, filter.to) && (
        <p className="text-danger small" role="alert">
          Enter valid receive from and to dates (from cannot be after to).
        </p>
      )}

      {hidden > 0 && (
        <p className="sb-hidden-note">
          {hidden} selected {hidden === 1 ? 'receipt is' : 'receipts are'} hidden by the filter.{' '}
          <Button variant="link" size="sm" className="p-0 align-baseline" onClick={() => change({ ...NO_FILTER, selectedOnly: true })}>
            Show selected
          </Button>
        </p>
      )}

      <Table responsive hover size="sm" className="align-middle mb-0 erp-doc-table sb-picker" aria-label="Billable receipts">
        <thead>
          <tr>
            <th scope="col" className="sb-check">
              <PageCheckbox rows={rows} selected={selected} disabled={disabled} onChange={setPicked} />
            </th>
            <th scope="col">MRR</th>
            <th scope="col">Invoice no</th>
            <th scope="col">Invoice date</th>
            <th scope="col">PO</th>
            <th scope="col">Receive no</th>
            <th scope="col">Receive date</th>
            <th scope="col" className="text-end">
              Amount
            </th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => {
            const isPicked = selected.has(row.materialReceiveId)

            return (
              // The checkbox does the same for the keyboard; the row is only a larger target.
              <tr
                key={row.materialReceiveId}
                className={isPicked ? 'erp-row-highlight' : undefined}
                onClick={(event) => {
                  if (!disabled && event.target.tagName !== 'INPUT') toggle(row)
                }}
              >
                <td className="sb-check">
                  <Form.Check.Input
                    type="checkbox"
                    aria-label={`Select MRR ${row.mrrNo}`}
                    checked={isPicked}
                    disabled={disabled}
                    onChange={() => toggle(row)}
                  />
                </td>
                <td className="fw-semibold erp-num">{row.mrrNo}</td>
                <td>{row.invoiceNo}</td>
                <td className="text-nowrap erp-num">{formatDate(row.invoiceDate)}</td>
                <td>{row.poNo}</td>
                <td>{row.receiveNo}</td>
                <td className="text-nowrap erp-num">{formatDate(row.receiveDate)}</td>
                <td className="text-end erp-num">{formatAmount(row.lineTotal)}</td>
              </tr>
            )
          })}
          {rows.length === 0 && (
            <tr>
              <td colSpan={8} className="text-center text-muted py-3">
                {receives.length === 0
                  ? 'This supplier has no unbilled material receives.'
                  : 'No receipts match these filters.'}
              </td>
            </tr>
          )}
        </tbody>
      </Table>

      {matching.length > 0 && (
        <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 mt-2">
          <span className="erp-muted">
            Showing {((current - 1) * PAGE_SIZE + 1).toLocaleString('en-US')}–
            {((current - 1) * PAGE_SIZE + rows.length).toLocaleString('en-US')} of {matching.length.toLocaleString('en-US')}
          </span>
          <div className="sb-pager">
            <PrevNextPager page={current} hasNext={current < lastPage} onChange={setPage} />
          </div>
        </div>
      )}
    </>
  )
}
