import { http, HttpResponse } from 'msw'

export const apiError = (status, errorMessage) => HttpResponse.json({ errorMessage, isError: true }, { status })

export const ok = (result, total) => HttpResponse.json({ result, total, isError: false })

/**
 * A small in-memory version of one controller's endpoints. `base` is its URL and `paths` its route
 * names; leave a name out when the controller has no such endpoint. `received` records the writes.
 * `toRow` adds what the server would fill in. Use server.use afterwards to make one endpoint fail.
 */
export function createCrudApi({ base, paths, idKey, initial, toRow = (body) => body }) {
  let rows = initial.map((row) => ({ ...row }))
  const received = []

  const handlers = [
    http.get(`${base}/${paths.list}`, () => ok(rows, rows.length)),
    http.post(`${base}/${paths.create}`, async ({ request }) => {
      const body = await request.json()
      received.push({ method: 'POST', body })
      const id = Math.max(0, ...rows.map((row) => row[idKey])) + 1
      rows = [...rows, { ...toRow(body), [idKey]: id }]
      return ok(id)
    }),
    http.put(`${base}/${paths.update}/:id`, async ({ request, params }) => {
      const body = await request.json()
      const id = Number(params.id)
      received.push({ method: 'PUT', id, body })
      rows = rows.map((row) => (row[idKey] === id ? { ...row, ...toRow(body), [idKey]: id } : row))
      return ok(true)
    }),
  ]

  if (paths.remove) {
    handlers.push(
      http.delete(`${base}/${paths.remove}/:id`, ({ params }) => {
        const id = Number(params.id)
        received.push({ method: 'DELETE', id })
        rows = rows.filter((row) => row[idKey] !== id)
        return ok(true)
      }),
    )
  }

  return { handlers, received, rows: () => rows }
}
