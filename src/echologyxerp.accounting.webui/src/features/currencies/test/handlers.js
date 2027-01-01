import { http, HttpResponse } from 'msw'

const BASE = '*/api/accounting/currencies'

export const sampleCurrencies = [
  { currencyId: 1, companyId: 1, currencyCode: 'BDT', currencyName: 'Taka', exchangeRate: 1, remarks: null },
  { currencyId: 2, companyId: 1, currencyCode: 'USD', currencyName: 'US Dollar', exchangeRate: 1234.5, remarks: 'Bank rate' },
]

export const apiError = (status, errorMessage) => HttpResponse.json({ errorMessage, isError: true }, { status })

const ok = (result, total) => HttpResponse.json({ result, total, isError: false })

/**
 * A small in-memory version of the currency endpoints. `received` records the write requests.
 * Add a handler with server.use afterwards to make one endpoint fail.
 */
export function createCurrencyApi(initial = sampleCurrencies) {
  let rows = initial.map((row) => ({ ...row }))
  const received = []

  const handlers = [
    http.get(`${BASE}/get-currencies`, () => ok(rows, rows.length)),
    http.post(`${BASE}/create-currency`, async ({ request }) => {
      const body = await request.json()
      received.push({ method: 'POST', body })
      const currencyId = Math.max(0, ...rows.map((row) => row.currencyId)) + 1
      rows = [...rows, { ...body, currencyId, companyId: 1 }]
      return ok(currencyId)
    }),
    http.put(`${BASE}/update-currency/:id`, async ({ request, params }) => {
      const body = await request.json()
      received.push({ method: 'PUT', id: Number(params.id), body })
      rows = rows.map((row) => (row.currencyId === Number(params.id) ? { ...row, ...body } : row))
      return ok(true)
    }),
    http.delete(`${BASE}/delete-currency/:id`, ({ params }) => {
      received.push({ method: 'DELETE', id: Number(params.id) })
      rows = rows.filter((row) => row.currencyId !== Number(params.id))
      return ok(true)
    }),
  ]

  return { handlers, received }
}
