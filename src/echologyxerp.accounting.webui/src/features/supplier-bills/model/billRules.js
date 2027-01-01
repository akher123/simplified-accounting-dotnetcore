import { z } from 'zod'
import { formatDate, today } from '@/shared/lib/date'
import { optionalText, requiredId } from '@/shared/lib/schema'

export const BILL_STATUS = Object.freeze({
  draft: 'Draft',
  submitted: 'Submitted',
  accepted: 'Accepted',
  rejected: 'Rejected',
  returned: 'Returned',
})

// Database column sizes.
export const BILL_LIMITS = Object.freeze({ remarks: 250, reason: 500 })

/** Only these can be changed and submitted. */
export const isEditable = (status) => status === BILL_STATUS.draft || status === BILL_STATUS.returned

export const billSchema = z.object({
  supplierId: requiredId('Supplier is required.'),
  billDate: z.string().min(1, 'Bill date is required.'),
  remarks: optionalText(BILL_LIMITS.remarks),
})

export const emptyBill = () => ({ supplierId: '', billDate: today(), remarks: '' })

export const toBillValues = (bill) => ({
  supplierId: String(bill.supplierId),
  billDate: formatDate(bill.billDate),
  remarks: bill.remarks ?? '',
})

/** A rejection needs a reason; a return may go without a comment. */
export const reasonSchema = (required) =>
  z.object({
    reason: required
      ? z.string().trim().min(1, 'Reason is required for rejection.').max(BILL_LIMITS.reason)
      : optionalText(BILL_LIMITS.reason),
  })

/** Amounts have 3 decimals; rounding keeps floating point noise out of a sum. */
export const sumAmounts = (rows, key) =>
  Math.round(rows.reduce((sum, row) => sum + (row[key] ?? 0), 0) * 1000) / 1000

/** "code to name", as the Web Forms screens show an account. */
export const accountLabel = ({ accountCode, accountName }) => [accountCode, accountName].filter(Boolean).join(' to ')

/**
 * Accepting posts each line rounded to 2 decimals, and the bill total rounded once. The database refuses the
 * bill when the two differ, which can happen with amounts that have a third decimal. Null when they agree.
 */
export function roundingGap(rows) {
  // Whole thousandths, so that halves round away from zero as they do in the database.
  const toCents = (thousandths) => Math.sign(thousandths) * Math.floor((Math.abs(thousandths) + 5) / 10)
  const amounts = rows.map((row) => Math.round(row.lineTotal * 1000))
  const lines = amounts.reduce((sum, amount) => sum + toCents(amount), 0)
  const total = toCents(amounts.reduce((sum, amount) => sum + amount, 0))

  return lines === total ? null : { lines: lines / 100, total: total / 100 }
}

/** The ids the server says are on the bill. */
export const savedSelection = (receives) =>
  new Set(receives.filter((receive) => receive.isSelected).map((receive) => receive.materialReceiveId))

export const sameSelection = (first, second) => first.size === second.size && [...first].every((id) => second.has(id))

export const isBadRange = (from, to) => Boolean(from && to && from > to)

const SEARCHED = ['mrrNo', 'invoiceNo', 'poNo', 'receiveNo']

/** Narrows the receives on screen. A wrong date range is ignored, not applied. */
export function filterReceives(receives, { text = '', from = '', to = '', selectedOnly = false }, selected) {
  const needle = text.trim().toLowerCase()
  const useRange = !isBadRange(from, to)

  return receives.filter((receive) => {
    if (selectedOnly && !selected.has(receive.materialReceiveId)) return false
    if (needle && !SEARCHED.some((key) => receive[key]?.toLowerCase().includes(needle))) return false

    const date = formatDate(receive.receiveDate)
    return !useRange || ((!from || date >= from) && (!to || date <= to))
  })
}
