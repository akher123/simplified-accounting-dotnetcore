// The rules of the Web Forms material receive page (MaterialReceive.aspx).
import { z } from 'zod'
import { formatDate, today } from '@/shared/lib/date'
import { optionalText, requiredId, requiredText } from '@/shared/lib/schema'

// Lengths of the database columns.
export const MRR_LIMITS = { poNo: 50, receiveNo: 30, billNo: 50, remarks: 250 }

export const receiptSchema = z.object({
  poNo: requiredText('PO number', MRR_LIMITS.poNo),
  supplierId: requiredId('Supplier is required.'),
  receiveNo: requiredText('Receive number', MRR_LIMITS.receiveNo),
  receiveDate: z.string().min(1, 'Receive date is required.'),
  billNo: optionalText(MRR_LIMITS.billNo),
  billDate: z.string(),
  accountId: requiredId('Inventory account is required.'),
  remarks: optionalText(MRR_LIMITS.remarks),
})

// Quantity and rate are decimal(18,3). 9 whole digits keep a JavaScript number exact.
const DECIMAL = /^\d{1,9}(\.\d{1,3})?$/
// The amount column is decimal(18,3) too.
const MAX_AMOUNT = 999_999_999_999

const decimalText = (label) =>
  z
    .string()
    .trim()
    .transform((value) => value.replaceAll(',', ''))
    .pipe(
      z
        .string()
        .min(1, `Enter a valid ${label}.`)
        .regex(DECIMAL, `Use up to 9 digits and 3 decimals for the ${label}.`)
        .transform(Number),
    )

export const lineSchema = z
  .object({
    itemId: z.number({ error: 'Select an item from the list.' }).int().positive('Select an item from the list.'),
    quantity: decimalText('quantity').pipe(z.number().positive('Quantity must be greater than zero.')),
    rate: decimalText('rate'),
  })
  .refine((line) => line.quantity * line.rate <= MAX_AMOUNT, {
    message: 'The amount is too large.',
    path: ['rate'],
  })

export const emptyReceipt = () => ({
  poNo: '',
  supplierId: '',
  receiveNo: '',
  receiveDate: today(),
  billNo: '',
  billDate: '',
  accountId: '',
  remarks: '',
})

/** Form values for a receive read from the API. */
export const toReceiptValues = (receive) => ({
  poNo: receive.poNo ?? '',
  supplierId: String(receive.supplierId),
  receiveNo: receive.receiveNo ?? '',
  receiveDate: formatDate(receive.receiveDate),
  billNo: receive.billNo ?? '',
  billDate: formatDate(receive.billDate),
  accountId: String(receive.accountId),
  remarks: receive.remarks ?? '',
})

/** The body of the save request, from values that passed `receiptSchema`. */
export const toSaveRequest = (materialReceiveId, mrrNo, values) => ({
  ...values,
  materialReceiveId,
  mrrNo,
  billNo: values.billNo || null,
  billDate: values.billDate || null,
  remarks: values.remarks || null,
})
