import { describe, expect, it } from 'vitest'
import { lineSchema, remainingOf, toLineRequest, toSaveRequest } from '../model/voucherRules'

const line = (debitAmount, creditAmount, extra) => ({
  accountId: '11',
  costCenterId: '1',
  currencyId: '1',
  exchangeRate: '1',
  debitAmount,
  creditAmount,
  description: '',
  billNo: '',
  ...extra,
})

const firstError = (values) => lineSchema.safeParse(values).error?.issues[0].message

describe('a voucher line', () => {
  it('takes a debit or a credit, with up to 2 decimals', () => {
    expect(lineSchema.parse(line('1,250.5', ''))).toMatchObject({ debitAmount: 1250.5, creditAmount: 0 })
    expect(firstError(line('10', '10'))).toBe('Enter either a debit or a credit amount, not both.')
    expect(firstError(line('', ''))).toBe('Enter a debit or credit amount.')
    expect(firstError(line('1.005', ''))).toBe('Use a number with up to 2 decimals.')
    expect(firstError(line('-5', ''))).toBe('Use a number with up to 2 decimals.')
  })

  it('needs an account and a positive rate', () => {
    expect(firstError(line('1', '', { accountId: '' }))).toBe('Account is required.')
    expect(firstError(line('1', '', { exchangeRate: '0' }))).toBe('Exchange rate must be greater than zero.')
  })

  it('refers a bill voucher line to its own reference number', () => {
    const type = { voucherTypeId: 12, typeCode: 'BV' }

    expect(toLineRequest({ lineId: 0, type, postNo: '0000000009', bill: null, values: {} })).toMatchObject({
      billReferenceNo: '0000000009',
      billDetailNo: '',
    })
  })
})

describe('the balance of a pending bill', () => {
  const bill = { billDetailNo: '30', finalAmount: 800 }
  const paying = (debitAmount, billDetailNo = '30') => ({ debitAmount, billDetailNo })

  it('takes off what the draft lines pay', () => {
    expect(remainingOf(bill, [paying(300.1), paying(0.2), paying(50, '31')])).toBe(499.7)
  })

  it('does not take off twice what the saved voucher already pays', () => {
    expect(remainingOf(bill, [paying(200)], [paying(200)])).toBe(800)
    expect(remainingOf(bill, [paying(250)], [paying(200)])).toBe(750)
  })
})

describe('the save request', () => {
  const values = {
    voucherTypeId: 12,
    paymentModeId: '2',
    postDate: '2026-12-29',
    voucherNo: 'V-1',
    description: '',
    referenceNo: '',
    dinNo: '',
    chequeNo: 'typed',
    chequeDate: '2027-01-01',
    payType: 'A',
    accountName: 'typed',
  }
  const saved = { voucherId: 4, voucherTypeId: 12, chequeNo: 'INV-9', chequeDate: '2026-12-01T00:00:00' }

  it('keeps the bill number a bill voucher holds in the cheque number', () => {
    expect(toSaveRequest({ voucher: saved, postNo: '4', values, typeCode: 'BV' })).toMatchObject({
      voucherId: 4,
      paymentModeId: 2,
      chequeNo: 'INV-9',
      chequeDate: '2026-12-01T00:00:00',
      payType: '',
      accountName: '',
    })
  })

  it('sends the cheque fields only for cheque types', () => {
    expect(toSaveRequest({ voucher: null, postNo: '5', values, typeCode: 'BP' })).toMatchObject({
      voucherId: 0,
      chequeNo: 'typed',
      payType: 'A',
    })
    expect(
      toSaveRequest({ voucher: saved, postNo: '4', values: { ...values, voucherTypeId: 5 }, typeCode: 'JV' }),
    ).toMatchObject({ paymentModeId: null, chequeNo: '', chequeDate: null })
  })
})
