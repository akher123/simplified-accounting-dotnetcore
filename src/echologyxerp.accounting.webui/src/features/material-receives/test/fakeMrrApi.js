import { http } from 'msw'
import { apiError, ok } from '@/test/fakeApi'

const BASE = '/api/accounting/material-receives'

export const items = [
  { itemId: 1, itemCode: 'YRN-001', itemName: 'Cotton yarn', uom: 'Kg' },
  { itemId: 2, itemCode: 'ACC-010', itemName: 'Button', uom: 'Pcs' },
]

const itemOf = (itemId) => items.find((item) => item.itemId === itemId)

const line = (id, itemId, quantity, rate) => ({
  materialReceiveTempDetailId: id,
  ...itemOf(itemId),
  quantity,
  rate,
  amount: quantity * rate,
})

const savedReceive = () => ({
  materialReceiveId: 5,
  mrrNo: '00000005',
  poNo: 'PO-5',
  supplierId: 8,
  supplierName: 'Old Supplier',
  receiveNo: 'R-5',
  receiveDate: '2026-12-29T00:00:00',
  billNo: 'B-5',
  billDate: '2026-12-30T00:00:00',
  accountId: 18,
  accountCode: '02010002',
  accountName: 'Yarn Store',
  remarks: null,
  lines: [line(0, 1, 10, 2.5)],
})

/** The material receive endpoints with in-memory draft lines. `received` records the writes. */
export function createMrrApi({ receives = [savedReceive()], draft = [] } = {}) {
  let rows = receives
  let lines = draft
  let nextLineId = 100
  const received = []
  const searches = []

  const record = (action, body) => received.push(body === undefined ? { action } : { action, body })

  const handlers = [
    http.get('/api/accounting/suppliers/get-suppliers', () =>
      ok([{ supplierID: 3, supplierName: 'Textile Traders' }]),
    ),
    http.get(`${BASE}/get-inventory-accounts`, () =>
      ok([
        { accountId: 17, accountCode: '02010001', accountName: 'Finished Goods' },
        { accountId: 18, accountCode: '02010002', accountName: 'Yarn Store' },
      ]),
    ),
    http.get(`${BASE}/get-items`, () => ok(items)),
    http.get(`${BASE}/get-next-mrr-no`, () => ok('00000006')),
    http.get(`${BASE}/search-material-receives`, ({ request }) => {
      const params = Object.fromEntries(new URL(request.url).searchParams)
      searches.push(params)
      const size = Number(params.pageSize)
      const matching = rows.filter((row) => row.poNo.includes(params.searchPoNo ?? ''))
      const page = matching.slice((params.pageNumber - 1) * size, params.pageNumber * size)

      return ok(
        page.map((row) => ({
          ...row,
          lines: undefined,
          lineTotal: row.lines.reduce((sum, each) => sum + each.amount, 0),
        })),
        page.length,
      )
    }),
    http.get(`${BASE}/get-material-receive-by-id/:id`, ({ params }) =>
      ok(rows.find((row) => row.materialReceiveId === Number(params.id)) ?? null),
    ),
    http.get(`${BASE}/get-mrr-temp-lines`, () => ok(lines)),
    http.get(`${BASE}/temp-line-total`, () => ok(lines.reduce((sum, each) => sum + each.amount, 0))),
    http.post(`${BASE}/clear-mrr-temp-lines`, () => {
      record('clear')
      lines = []
      return ok(true)
    }),
    http.post(`${BASE}/begin-edit/:id`, ({ params }) => {
      record('begin-edit')
      const receive = rows.find((row) => row.materialReceiveId === Number(params.id))
      lines = receive.lines.map((each) => ({ ...each, materialReceiveTempDetailId: ++nextLineId }))
      return ok(true)
    }),
    http.post(`${BASE}/save-temp-lines`, async ({ request }) => {
      const body = await request.json()
      record('save-line', body)
      const id = body.materialReceiveTempDetailId || ++nextLineId
      const saved = line(id, body.itemId, body.quantity, body.rate)
      lines = body.materialReceiveTempDetailId
        ? lines.map((each) => (each.materialReceiveTempDetailId === id ? saved : each))
        : [...lines, saved]
      return ok(true)
    }),
    http.delete(`${BASE}/delete-mrr-temp-lines/:id`, ({ params }) => {
      record('delete-line')
      lines = lines.filter((each) => each.materialReceiveTempDetailId !== Number(params.id))
      return ok(true)
    }),
    http.post(`${BASE}/save-material-receive`, async ({ request }) => {
      const body = await request.json()
      record('save', body)
      if (lines.length === 0) return apiError(500, 'Add at least one item line before saving.')

      const id = body.materialReceiveId || 6
      const existing = rows.find((row) => row.materialReceiveId === id)
      const saved = {
        ...existing,
        ...body,
        materialReceiveId: id,
        mrrNo: existing?.mrrNo ?? '00000006',
        supplierName: 'Textile Traders',
        lines,
      }
      rows = [saved, ...rows.filter((row) => row.materialReceiveId !== id)]
      lines = []
      return ok(id)
    }),
    http.delete(`${BASE}/delete-material-receive/:id`, ({ params }) => {
      record('delete')
      rows = rows.filter((row) => row.materialReceiveId !== Number(params.id))
      return ok(true)
    }),
  ]

  return {
    handlers,
    received,
    searches,
    actions: () => received.map((entry) => entry.action),
    body: (action) => received.find((entry) => entry.action === action)?.body,
    lines: () => lines,
  }
}
