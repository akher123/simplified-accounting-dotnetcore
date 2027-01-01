// The rules of the Web Forms voucher pages (VoucherPosting.aspx and VoucherApproval.aspx).
import { z } from 'zod'
import { formatDate, today } from '@/shared/lib/date'
import { optionalText, requiredId, requiredText } from '@/shared/lib/schema'

export const VOUCHER_STATUS = Object.freeze({
  submitted: 'Submitted',
  approved: 'Approved',
  rejected: 'Rejected',
})

const BILL_VOUCHER = 'BV'
const CHEQUE_TYPES = ['BP', 'BR', 'CV']

export const isBillVoucher = (typeCode) => typeCode === BILL_VOUCHER
export const hasCheque = (typeCode) => CHEQUE_TYPES.includes(typeCode)
export const hasPayMode = (typeCode) => hasCheque(typeCode) || isBillVoucher(typeCode)

export const PAY_TYPES = [
  { value: 'A', label: 'AC/PAY' },
  { value: 'C', label: 'CASH' },
]

// Lengths of the database columns.
export const VOUCHER_LIMITS = Object.freeze({
  voucherNo: 20,
  description: 250,
  referenceNo: 50,
  dinNo: 50,
  chequeNo: 50,
  accountName: 150,
  note: 250,
  billNo: 50,
  reason: 500,
})

export const headerSchema = z.object({
  voucherTypeId: requiredId('Voucher type is required.'),
  voucherNo: requiredText('Voucher number', VOUCHER_LIMITS.voucherNo),
  postDate: z.string().min(1, 'Date is required.'),
  paymentModeId: z.string(),
  chequeNo: optionalText(VOUCHER_LIMITS.chequeNo),
  chequeDate: z.string(),
  payType: z.string(),
  accountName: optionalText(VOUCHER_LIMITS.accountName),
  referenceNo: optionalText(VOUCHER_LIMITS.referenceNo),
  dinNo: optionalText(VOUCHER_LIMITS.dinNo),
  description: optionalText(VOUCHER_LIMITS.description),
})

// The amount columns are decimal(18,2). 12 whole digits keep a JavaScript number exact.
const amountText = z
  .string()
  .trim()
  .transform((value) => value.replaceAll(',', ''))
  .pipe(
    z
      .string()
      .regex(/^(\d{1,12}(\.\d{1,2})?)?$/, 'Use a number with up to 2 decimals.')
      .transform(Number),
  )

export const lineSchema = z
  .object({
    accountId: requiredId('Account is required.'),
    costCenterId: requiredId('Cost center is required.'),
    currencyId: requiredId('Currency is required. Add BDT in Currencies (Master setup).'),
    exchangeRate: z
      .string()
      .trim()
      .regex(/^\d{1,9}(\.\d{1,6})?$/, 'Enter a valid exchange rate.')
      .transform(Number)
      .pipe(z.number().positive('Exchange rate must be greater than zero.')),
    debitAmount: amountText,
    creditAmount: amountText,
    description: optionalText(VOUCHER_LIMITS.note),
    billNo: optionalText(VOUCHER_LIMITS.billNo),
  })
  .superRefine(({ debitAmount, creditAmount }, context) => {
    let message = null
    if (debitAmount > 0 && creditAmount > 0) message = 'Enter either a debit or a credit amount, not both.'
    else if (!debitAmount && !creditAmount) message = 'Enter a debit or credit amount.'

    if (message) context.addIssue({ code: 'custom', message, path: ['debitAmount'] })
  })

export const emptyHeader = () => ({
  voucherTypeId: '',
  voucherNo: '',
  postDate: today(),
  paymentModeId: '',
  chequeNo: '',
  chequeDate: today(),
  payType: 'A',
  accountName: '',
  referenceNo: '',
  dinNo: '',
  description: '',
})

/** Form values for a voucher read from the API. */
export const toHeaderValues = (voucher) => ({
  voucherTypeId: String(voucher.voucherTypeId),
  voucherNo: voucher.voucherNo ?? '',
  postDate: formatDate(voucher.postDate),
  paymentModeId: voucher.paymentModeId ? String(voucher.paymentModeId) : '',
  chequeNo: voucher.chequeNo ?? '',
  chequeDate: formatDate(voucher.chequeDate) || today(),
  payType: voucher.payType || 'A',
  accountName: voucher.accountName ?? '',
  referenceNo: voucher.referenceNo ?? '',
  dinNo: voucher.dinNo ?? '',
  description: voucher.description ?? '',
})

/**
 * The body of the save request, from values that passed `headerSchema`. `voucher` is the saved one
 * being edited, if any.
 */
export function toSaveRequest({ voucher, postNo, values, typeCode }) {
  const cheque = hasCheque(typeCode)
  // The cheque number of a bill voucher holds the supplier's bill number; editing must not drop it.
  const kept = voucher?.voucherTypeId === values.voucherTypeId ? voucher : null

  return {
    voucherId: voucher?.voucherId ?? 0,
    voucherTypeId: values.voucherTypeId,
    paymentModeId: hasPayMode(typeCode) && values.paymentModeId ? Number(values.paymentModeId) : null,
    postNo,
    postDate: values.postDate,
    voucherNo: values.voucherNo,
    description: values.description,
    referenceNo: values.referenceNo,
    dinNo: values.dinNo,
    chequeNo: cheque ? values.chequeNo : (kept?.chequeNo ?? ''),
    chequeDate: cheque ? values.chequeDate || null : (kept?.chequeDate ?? null),
    payType: cheque ? values.payType : '',
    accountName: cheque ? values.accountName : '',
  }
}

/** The body of a draft line, from values that passed `lineSchema`. `bill` is the bill it pays. */
export const toLineRequest = ({ lineId, type, postNo, bill, values }) => ({
  ...values,
  voucherTempLineId: lineId,
  voucherTypeId: type.voucherTypeId,
  billReferenceNo: bill?.billReferenceNo || (isBillVoucher(type.typeCode) ? postNo : ''),
  billDetailNo: bill?.billDetailNo ?? '',
  billKey: bill?.billKey ?? '',
})

/**
 * Whether a saved voucher pays a bill. As in the API: outside a bill voucher, a line pays a bill when
 * it carries the reference of another voucher.
 */
export const paysBill = (voucher, lines, typeCode) =>
  !isBillVoucher(typeCode) &&
  lines.some((line) => line.billReferenceNo && line.billReferenceNo !== voucher.postNo)

/** Amounts have 2 decimals; rounding keeps floating point noise out. */
export const round = (value) => Math.round(value * 100) / 100

export const sumAmounts = (rows, key) => round(rows.reduce((sum, row) => sum + (row[key] ?? 0), 0))

/**
 * What is still to pay on a pending bill. The server already counts what saved vouchers paid, this
 * one included, so only the difference between the draft and the saved lines is taken off here.
 */
export function remainingOf(bill, draftLines, savedLines = []) {
  const paidBy = (lines) =>
    sumAmounts(
      lines.filter((line) => line.billDetailNo === bill.billDetailNo),
      'debitAmount',
    )

  return round(bill.finalAmount - (paidBy(draftLines) - paidBy(savedLines)))
}

/** "code to name", as the Web Forms screens show an account. */
export const accountLabel = ({ accountCode, accountName }) => [accountCode, accountName].filter(Boolean).join(' to ')

export const typeLabel = ({ typeCode, typeName }) => [typeCode, typeName].filter(Boolean).join(' to ')
