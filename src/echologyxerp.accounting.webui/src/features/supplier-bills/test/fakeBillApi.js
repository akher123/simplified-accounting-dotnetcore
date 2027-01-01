import { http } from 'msw'
import { apiError, ok } from '@/test/fakeApi'

const BASE = '/api/accounting/supplier-bills'

const receive = (id, supplierId, lineTotal, receiveDate) => ({
  materialReceiveId: id,
  supplierId,
  mrrNo: String(id).padStart(8, '0'),
  invoiceNo: `INV-${id}`,
  invoiceDate: null,
  poNo: `PO-${id}`,
  receiveNo: `R-${id}`,
  receiveDate: `${receiveDate}T00:00:00`,
  lineTotal,
})

export const receives = [
  receive(11, 3, 100.125, '2026-12-01'),
  receive(12, 3, 250.25, '2026-12-15'),
  receive(13, 3, 40, '2026-12-20'),
  receive(21, 4, 900, '2026-12-05'),
]

export const bill = (patch) => ({
  supplierBillId: 7,
  supplierBillNo: '00000007',
  supplierId: 3,
  supplierName: 'Textile Traders',
  billDate: '2026-12-29T00:00:00',
  totalAmount: 100.125,
  status: 'Draft',
  remarks: 'First bill',
  rejectionReason: null,
  submittedDate: null,
  verifiedDate: null,
  voucherPostNo: '',
  voucherStatus: '',
  postedDate: null,
  receiveIds: [11],
  ...patch,
})

/** The supplier bill endpoints with in-memory bills. `received` records the writes. */
export function createBillApi({ bills = [bill()], stock = receives } = {}) {
  let rows = bills
  const received = []
  const searches = []

  const record = (action, body) => received.push(body === undefined ? { action } : { action, body })
  const find = (id) => rows.find((row) => row.supplierBillId === Number(id))
  const change = (id, patch) => {
    rows = rows.map((row) => (row.supplierBillId === Number(id) ? { ...row, ...patch } : row))
  }
  const linesOf = (ids) => stock.filter((each) => ids.includes(each.materialReceiveId))
  const totalOf = (ids) => linesOf(ids).reduce((sum, each) => sum + each.lineTotal, 0)

  const handlers = [
    http.get('/api/accounting/suppliers/get-suppliers', () =>
      ok([
        { supplierID: 3, supplierName: 'Textile Traders' },
        { supplierID: 4, supplierName: 'Yarn House' },
      ]),
    ),
    http.get(`${BASE}/search-supplier-bills`, ({ request }) => {
      const params = Object.fromEntries(new URL(request.url).searchParams)
      searches.push(params)
      const matching = rows.filter((row) => !params.status || row.status === params.status)
      const size = Number(params.pageSize)

      return ok(matching.slice((params.pageNumber - 1) * size, params.pageNumber * size))
    }),
    http.get(`${BASE}/get-supplier-bill-by-id/:id`, ({ params }) => ok(find(params.id) ?? null)),
    http.get(`${BASE}/get-supplier-bill-details-by-id/:id`, ({ params }) =>
      ok(
        linesOf(find(params.id)?.receiveIds ?? []).map((each) => ({
          ...each,
          supplierBillDetailId: each.materialReceiveId + 500,
          amount: each.lineTotal,
          accountCode: '02010001',
          accountName: 'Finished Goods',
        })),
      ),
    ),
    http.get(`${BASE}/get-billable-material-receives`, ({ request }) => {
      const params = new URL(request.url).searchParams
      const mine = find(params.get('supplierBillId'))
      const taken = rows.filter((row) => row !== mine).flatMap((row) => row.receiveIds)

      return ok(
        stock
          .filter((each) => each.supplierId === Number(params.get('supplierId')))
          .filter((each) => !taken.includes(each.materialReceiveId))
          .map((each) => ({ ...each, isSelected: mine?.receiveIds.includes(each.materialReceiveId) ?? false })),
      )
    }),
    http.get(`${BASE}/get-next-bill-no`, () => ok('00000008')),
    http.get(`${BASE}/get-journal-preview/:id`, ({ params }) => {
      const found = find(params.id)

      return ok([
        ...linesOf(found.receiveIds).map((each) => ({
          lineType: 'Debit',
          supplierBillDetailId: each.materialReceiveId + 500,
          accountCode: '02010001',
          accountName: 'Finished Goods',
          debitAmount: each.lineTotal,
          creditAmount: 0,
          lineDescription: each.mrrNo,
        })),
        {
          lineType: 'Credit',
          supplierBillDetailId: null,
          accountCode: '03010001',
          accountName: 'Textile Traders',
          debitAmount: 0,
          creditAmount: totalOf(found.receiveIds),
          lineDescription: 'Supplier payable',
        },
      ])
    }),
    http.post(`${BASE}/save-draft-bill`, async ({ request }) => {
      const body = await request.json()
      record('save', body)
      const id = body.supplierBillId ?? 8
      const saved = bill({
        ...find(id),
        supplierBillId: id,
        supplierBillNo: find(id)?.supplierBillNo ?? '00000008',
        supplierId: body.supplierId,
        billDate: `${body.billDate}T00:00:00`,
        remarks: body.remarks,
        status: find(id)?.status ?? 'Draft',
        receiveIds: body.materialReceiveIds,
        totalAmount: totalOf(body.materialReceiveIds),
      })
      rows = [saved, ...rows.filter((row) => row.supplierBillId !== id)]
      return ok(id)
    }),
    http.post(`${BASE}/supplier-bill-submit/:id`, ({ params }) => {
      record('submit')
      change(params.id, { status: 'Submitted', submittedDate: '2026-12-31T20:30:00', rejectionReason: null })
      return ok(true)
    }),
    http.post(`${BASE}/accept-supplier-bill/:id`, ({ params }) => {
      record('accept')
      if (find(params.id).status !== 'Submitted') return apiError(500, 'Only submitted bills can be verified.')

      change(params.id, { status: 'Accepted', voucherPostNo: '0000000042', voucherStatus: 'Submitted' })
      return ok('Supplier bill accepted. BV ref 0000000042 created (pending senior approval).')
    }),
    http.post(`${BASE}/reject-supplier-bill/:id`, async ({ params, request }) => {
      const body = await request.json()
      record('reject', body)
      change(params.id, { status: 'Rejected', rejectionReason: body.reason })
      return ok(true)
    }),
    http.post(`${BASE}/return-for-correction-bill/:id`, async ({ params, request }) => {
      const body = await request.json()
      record('return', body)
      change(params.id, { status: 'Returned', rejectionReason: body.reason })
      return ok(true)
    }),
  ]

  return {
    handlers,
    received,
    searches,
    actions: () => received.map((entry) => entry.action),
    body: (action) => received.find((entry) => entry.action === action)?.body,
    bill: find,
  }
}
