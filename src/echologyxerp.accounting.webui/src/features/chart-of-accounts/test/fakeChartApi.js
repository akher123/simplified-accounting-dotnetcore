import { http } from 'msw'
import { ok } from '@/test/fakeApi'

const BASE = '/api/accounting/chart-of-accounts'

export const account = (controlCode, recordId, name, extra = {}, items = []) => ({
  controlCode,
  recordId,
  name,
  text: name,
  code: `code-${controlCode}${recordId}`,
  parentCode: 'parent',
  mapCode: null,
  expanded: false,
  hasChildMaps: false,
  hasGlHeads: false,
  items,
  ...extra,
})

const sampleTree = () => [
  account('T', 1, 'Assets', { code: '1', parentCode: '0', expanded: true }, [
    account('A', 2, 'Current Assets', { code: '02', parentCode: '1' }, [
      account('M', 4, 'Inventory', { code: '0201', parentCode: '02' }, [
        account('N', 16, 'Stock', { code: '02010005', parentCode: '0201', mapCode: '0005' }),
      ]),
      account('M', 10, 'Cash at Bank', { code: '0207', parentCode: '02' }, [
        account('N', 14, 'IFIC Bank', { code: '02070003', parentCode: '0207', mapCode: '0003', hasGlHeads: true }, [
          account('G', 12, 'ERQ account', { text: '02070001--ERQ account', code: '02070001', mapCode: '0003' }),
        ]),
      ]),
    ]),
  ]),
]

const CHILD_LEVEL = { A: 'M', M: 'N' }

// Applies `change` to every node; returning null removes it.
const mapTree = (nodes, change) =>
  nodes.flatMap((node) => {
    const changed = change({ ...node, items: mapTree(node.items, change) })
    return changed ? [changed] : []
  })

/** The chart endpoints over an in-memory tree. `received` records the writes. */
export function createChartApi(initial = sampleTree()) {
  let tree = initial
  let nextId = 100
  const received = []

  const handlers = [
    http.get(`${BASE}/tree`, () => ok(tree)),
    http.post(`${BASE}/create`, async ({ request }) => {
      const body = await request.json()
      received.push({ method: 'POST', body })
      nextId += 1
      const child = account(CHILD_LEVEL[body.controlCode] ?? body.childControlCode, nextId, body.name)
      tree = mapTree(tree, (node) =>
        node.controlCode === body.controlCode && node.recordId === body.recordId
          ? { ...node, items: [...node.items, child] }
          : node,
      )
      return ok(true)
    }),
    http.put(`${BASE}/update`, async ({ request }) => {
      const body = await request.json()
      received.push({ method: 'PUT', body })
      tree = mapTree(tree, (node) =>
        node.controlCode === body.controlCode && node.recordId === body.recordId
          ? { ...node, name: body.name, text: body.name }
          : node,
      )
      return ok(true)
    }),
    http.delete(`${BASE}/delete/:id`, ({ params }) => {
      const id = Number(params.id)
      received.push({ method: 'DELETE', id })
      tree = mapTree(tree, (node) => (node.controlCode === 'G' && node.recordId === id ? null : node))
      return ok(true)
    }),
  ]

  return { handlers, received }
}
