import { http } from 'msw'
import { apiError, ok } from '@/test/fakeApi'

const API = '/api/accounting'
const BASE = `${API}/vouchers`

const types = [
  { voucherTypeId: 3, typeCode: 'BP', typeName: 'Bank Payment' },
  { voucherTypeId: 5, typeCode: 'JV', typeName: 'Journal Voucher' },
  { voucherTypeId: 12, typeCode: 'BV', typeName: 'Bill Voucher' },
]

const accounts = [
  { accountId: 11, accountCode: '02060001', accountName: 'Cash AC' },
  { accountId: 16, accountCode: '04020002', accountName: 'Echotex' },
]

const accountOf = (accountId) => accounts.find((each) => each.accountId === accountId)

const storedLine = (id, accountId, debitAmount, creditAmount, extra = {}) => ({
  voucherLineId: id,
  ...accountOf(accountId),
  costCenterId: 1,
  costCenterName: 'Head Office',
  currencyId: 1,
  exchangeRate: 1,
  debitAmount,
  creditAmount,
  description: '',
  billNo: '',
  billReferenceNo: '',
  billDetailNo: '',
  billKey: '',
  ...extra,
})

const voucher = (voucherId, voucherStatus, extra = {}) => ({
  voucherId,
  companyId: 1,
  voucherTypeId: 5,
  paymentModeId: null,
  postNo: String(voucherId).padStart(10, '0'),
  postDate: '2026-12-29T00:00:00',
  voucherNo: `V-${voucherId}`,
  description: `Voucher number ${voucherId}`,
  referenceNo: '',
  dinNo: '',
  chequeNo: '',
  chequeDate: null,
  payType: '',
  accountName: '',
  voucherStatus,
  rejectionReason: null,
  createdDate: '2026-12-29T10:00:00',
  approvedDate: null,
  ...extra,
})

export const pendingBill = {
  billReferenceNo: '0000000003',
  voucherNo: 'V-3',
  billNo: 'INV-9',
  postDate: '2026-12-20T00:00:00',
  description: 'AP — Echotex',
  billAmount: 1000,
  payAmount: 200,
  finalAmount: 800,
  billDetailNo: '30',
  billKey: '0000000003|16|30',
  accountCode: '04020002',
  accountName: 'Echotex',
}

/**
 * The voucher endpoints and the lists the screens need, with draft lines kept in memory.
 * `received` records the writes. Vouchers 1 (Submitted), 2 (Rejected) and 3 (Approved) exist.
 * With `paysBill`, their first line pays the pending bill.
 */
export function createVoucherApi({ paysBill = false } = {}) {
  const payment = paysBill
    ? {
        billReferenceNo: pendingBill.billReferenceNo,
        billDetailNo: pendingBill.billDetailNo,
        billKey: pendingBill.billKey,
      }
    : {}
  const lines = () => [storedLine(1, 16, 500, 0, payment), storedLine(2, 11, 0, 500)]
  let vouchers = [
    voucher(1, 'Submitted'),
    voucher(2, 'Rejected', { rejectionReason: 'Wrong account.' }),
    voucher(3, 'Approved', { voucherTypeId: 12, approvedDate: '2026-12-30T10:00:00' }),
  ]
  let draft = []
  let nextLineId = 100
  const received = []
  const record = (action, body) => received.push({ action, body })

  const row = (each) => ({
    ...each,
    typeCode: types.find((type) => type.voucherTypeId === each.voucherTypeId).typeCode,
    totalAmount: 500,
  })

  const balance = () => {
    const debitTotal = draft.reduce((sum, line) => sum + line.debitAmount, 0)
    const creditTotal = draft.reduce((sum, line) => sum + line.creditAmount, 0)

    return {
      debitTotal,
      creditTotal,
      isBalanced: debitTotal === creditTotal && debitTotal > 0,
      suggestedDebit: Math.max(creditTotal - debitTotal, 0),
      suggestedCredit: Math.max(debitTotal - creditTotal, 0),
    }
  }

  const decide = (id, change) => {
    vouchers = vouchers.map((each) => (each.voucherId === id ? { ...each, ...change } : each))
    return ok(true)
  }

  const handlers = [
    http.get(`${API}/voucher-types/get-voucher-types`, () => ok(types)),
    http.get(`${API}/payment-modes/get-payment-modes`, () =>
      ok([
        { paymentModeId: 1, modeName: 'Cash' },
        { paymentModeId: 2, modeName: 'Cheque' },
      ]),
    ),
    http.get(`${API}/voucher-type-payment-modes/get-mapped-mode-ids`, ({ request }) =>
      ok(new URL(request.url).searchParams.get('voucherTypeId') === '3' ? [2] : []),
    ),
    http.get(`${API}/cost-centers/get-cost-centers`, () => ok([{ costCenterId: 1, costCenterName: 'Head Office' }])),
    http.get(`${API}/currencies/get-currencies`, () => ok([{ currencyId: 1, currencyCode: 'BDT', exchangeRate: 1 }])),
    http.get(`${API}/chart-of-accounts/gl-accounts`, () => ok(accounts)),

    http.get(`${BASE}/search-vouchers`, ({ request }) => {
      const status = new URL(request.url).searchParams.get('voucherStatus')
      const rows = vouchers.filter((each) => !status || each.voucherStatus === status).map(row)
      return ok(rows, rows.length)
    }),
    http.get(`${BASE}/get-voucher-by-id/:id`, ({ params }) =>
      ok(vouchers.find((each) => each.voucherId === Number(params.id)) ?? null),
    ),
    http.get(`${BASE}/get-voucher-lines/:id`, () => ok(lines())),
    http.get(`${BASE}/next-voucher-no`, () => ok('0000000009')),
    http.get(`${BASE}/temp-lines`, () => ok(draft)),
    http.get(`${BASE}/get-voucher-temp-balance`, () => ok(balance())),
    http.get(`${BASE}/get-pending-bills`, ({ request }) =>
      ok(new URL(request.url).searchParams.get('accountId') === '16' ? [pendingBill] : []),
    ),

    http.post(`${BASE}/save-temp-voucher-lines`, async ({ request }) => {
      const body = await request.json()
      record('line', body)
      const id = body.voucherTempLineId || (nextLineId += 1)
      const saved = { ...body, ...accountOf(body.accountId), costCenterName: 'Head Office', voucherTempLineId: id }
      draft = body.voucherTempLineId
        ? draft.map((line) => (line.voucherTempLineId === id ? saved : line))
        : [...draft, saved]
      return ok(id)
    }),
    http.delete(`${BASE}/delete-voucher-temp-lines/:id`, ({ params }) => {
      draft = draft.filter((line) => line.voucherTempLineId !== Number(params.id))
      return ok(true)
    }),
    http.post(`${BASE}/clear-temp-lines`, () => {
      record('clear')
      draft = []
      return ok(true)
    }),
    http.post(`${BASE}/begin-edit-voucher/:id`, ({ params }) => {
      record('begin-edit', Number(params.id))
      draft = lines().map(({ voucherLineId, ...line }) => ({ ...line, voucherTempLineId: voucherLineId }))
      return ok(true)
    }),
    http.post(`${BASE}/save-voucher`, async ({ request }) => {
      const body = await request.json()
      record('save', body)
      if (body.voucherNo === 'TAKEN') return apiError(500, 'Voucher number already exists for this voucher type.')
      return ok(body.voucherId || 9)
    }),
    http.delete(`${BASE}/delete-voucher/:id`, ({ params }) => {
      const id = Number(params.id)
      record('delete', id)
      vouchers = vouchers.filter((each) => each.voucherId !== id)
      return ok(true)
    }),
    http.post(`${BASE}/approve-voucher/:id`, ({ params }) => {
      record('approve', Number(params.id))
      return decide(Number(params.id), { voucherStatus: 'Approved' })
    }),
    http.post(`${BASE}/reject-voucher/:id`, async ({ request, params }) => {
      const body = await request.json()
      record('reject', body)
      return decide(Number(params.id), { voucherStatus: 'Rejected', ...body })
    }),
  ]

  return { handlers, received, sent: (action) => received.filter((each) => each.action === action) }
}
