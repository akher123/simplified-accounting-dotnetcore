import { cleanup, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http } from 'msw'
import { describe, expect, it } from 'vitest'
import { ROLES } from '@/shared/auth'
import { apiError, ok } from '@/test/fakeApi'
import { renderApp, signInAs } from '@/test/renderApp'
import { server } from '@/test/server'
import { dialogToClose, press, pressInDialog } from '@/test/ui'
import { createMrrApi, items } from './fakeMrrApi'

const API = '/api/accounting/material-receives'

function visit(path) {
  signInAs(ROLES.BILL_PREPARER)
  const app = renderApp(path)

  return { user: userEvent.setup(), router: app.router }
}

async function openEditor(path, options) {
  const api = createMrrApi(options)
  server.use(...api.handlers)
  const page = visit(path)
  await screen.findByRole('table', { name: 'Item lines' }).catch(() => screen.findByText('No lines yet'))

  return { api, ...page }
}

const box = (name) => screen.getByRole('textbox', { name })
const choice = (name) => screen.getByRole('combobox', { name })
const total = () => screen.getByRole('status', { name: 'Total' })
const dateBox = () => screen.getByLabelText(/^Receive date/)

async function fillReceipt(user) {
  await user.type(box(/^PO no/), 'PO-9')
  await user.selectOptions(choice(/^Supplier/), 'Textile Traders')
  await user.type(box(/^Receive no/), 'R-9')
}

async function addLine(user, search, quantity, rate) {
  await user.type(choice('Item'), search)
  await user.keyboard('{Enter}')
  await user.type(box('Qty'), quantity)
  await user.type(box('Rate'), `${rate}{Enter}`)
}

describe('material receive list', () => {
  it('lists receives and searches with what was typed', async () => {
    const api = createMrrApi()
    server.use(...api.handlers)
    const { user, router } = visit('/material-receives')

    const table = await screen.findByRole('table', { name: 'Material receives' })
    expect(within(table).getByText('25.000')).toBeInTheDocument()
    expect(within(table).getByText('2026-12-29')).toBeInTheDocument()

    await user.type(box('PO no'), 'nothing')
    await press(user, 'Search')

    expect(await screen.findByText('No material receive records found.')).toBeInTheDocument()
    expect(api.searches.at(-1)).toEqual({ searchPoNo: 'nothing', pageNumber: '1', pageSize: '20' })
    expect(router.state.location.search).toBe('?po=nothing')

    await press(user, 'Reset')
    expect(await screen.findByRole('link', { name: '00000005' })).toBeInTheDocument()
  })

  it('pages with previous and next', async () => {
    const receives = Array.from({ length: 21 }, (_, index) => ({
      materialReceiveId: index + 1,
      mrrNo: `N-${index + 1}`,
      poNo: 'PO',
      receiveNo: 'R',
      receiveDate: '2027-01-01T00:00:00',
      supplierName: 'S',
      lines: [],
    }))
    server.use(...createMrrApi({ receives }).handlers)
    const { user } = visit('/material-receives')

    await screen.findByRole('link', { name: 'N-1' })
    await press(user, 'Next')

    expect(await screen.findByRole('link', { name: 'N-21' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Next' })).toBeDisabled()
    await press(user, 'Previous')
    expect(await screen.findByRole('link', { name: 'N-1' })).toBeInTheDocument()
  })

  it('shows why the list could not be read', async () => {
    server.use(http.get(`${API}/search-material-receives`, () => apiError(403, 'Not allowed here.')))
    visit('/material-receives')

    expect(await screen.findByText('Not allowed here.')).toBeInTheDocument()
  })
})

// Whole data-entry flows, typed key by key, need more than the default 5 seconds on a busy machine.
describe('material receive editor', { timeout: 20_000 }, () => {
  it('creates a receive with its lines and returns to the list', async () => {
    const { api, user } = await openEditor('/material-receives/new', {
      draft: [{ materialReceiveTempDetailId: 1, ...items[1], quantity: 1, rate: 1, amount: 1 }],
    })

    // A new receive starts empty, with the next number and the first store.
    expect(api.actions()).toEqual(['clear'])
    expect(await screen.findByDisplayValue('00000006')).toHaveAttribute('readonly')
    expect(choice(/^Store/)).toHaveDisplayValue('02010001 to Finished Goods')
    expect(choice(/^Supplier/)).toHaveDisplayValue('Select supplier…')

    await fillReceipt(user)
    await addLine(user, 'cotton', '4', '2.5')
    expect(await screen.findByRole('cell', { name: /Cotton yarn/ })).toBeInTheDocument()
    await addLine(user, 'ACC', '100', '0.5')
    expect(await screen.findByRole('cell', { name: /Button/ })).toBeInTheDocument()
    expect(total()).toHaveTextContent('60.000')
    expect(choice('Item')).toHaveValue('')

    await press(user, 'Save')

    expect(await screen.findByText('Material receive 00000006 saved successfully.')).toBeInTheDocument()
    expect(await screen.findByRole('table', { name: 'Material receives' })).toBeInTheDocument()
    expect(screen.queryByText(/You have unsaved changes/)).toBeNull()
    expect(api.body('save-line')).toEqual({ materialReceiveTempDetailId: 0, itemId: 1, quantity: 4, rate: 2.5 })
    expect(api.body('save')).toMatchObject({
      materialReceiveId: 0,
      mrrNo: '00000006',
      poNo: 'PO-9',
      supplierId: 3,
      receiveNo: 'R-9',
      billNo: null,
      billDate: null,
      accountId: 17,
    })
  })

  it('checks the header, the lines and a line that was typed but not added', async () => {
    const { api, user } = await openEditor('/material-receives/new')

    await press(user, 'Save')
    expect(await screen.findByText('PO number is required.')).toBeInTheDocument()
    expect(screen.getByText('Supplier is required.')).toBeInTheDocument()
    expect(screen.getByText('Receive number is required.')).toBeInTheDocument()

    await fillReceipt(user)
    await press(user, 'Save')
    expect(await screen.findByText('Add at least one item line before saving.')).toBeInTheDocument()

    await press(user, 'Add line')
    expect(await screen.findByText('Select an item from the list.')).toBeInTheDocument()
    expect(screen.getByText('Enter a valid quantity.')).toBeInTheDocument()

    await addLine(user, 'cotton', '1', '1')
    await screen.findByRole('cell', { name: /Cotton yarn/ })
    await user.type(box('Qty'), '3')
    await press(user, 'Save')

    expect(await screen.findByText(/An item line is not added yet/)).toBeInTheDocument()
    expect(api.actions()).not.toContain('save')

    await user.clear(box('Qty'))
    await waitFor(() => expect(screen.queryByText(/An item line is not added yet/)).not.toBeInTheDocument())
  })

  it('fills in a saved receive and lets its lines be changed and removed', async () => {
    const { api, user } = await openEditor('/material-receives/5')

    expect(api.actions()).toEqual(['begin-edit'])
    expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Material receive 00000005')
    expect(box(/^PO no/)).toHaveValue('PO-5')
    // The supplier is no longer in the active list but must stay selected.
    expect(choice(/^Supplier/)).toHaveDisplayValue('Old Supplier')
    expect(choice(/^Store/)).toHaveDisplayValue('02010002 to Yarn Store')
    expect(dateBox()).toHaveValue('2026-12-29')

    await press(user, 'Edit Cotton yarn')
    expect(box('Qty')).toHaveValue('10')
    await user.clear(box('Qty'))
    await user.type(box('Qty'), '12')
    await press(user, 'Update line')
    expect(await screen.findByRole('button', { name: 'Add line' })).toBeInTheDocument()
    expect(total()).toHaveTextContent('30.000')
    expect(api.body('save-line')).toMatchObject({ materialReceiveTempDetailId: 101, quantity: 12 })

    await press(user, 'Delete Cotton yarn')
    expect(await screen.findByText('No lines yet')).toBeInTheDocument()
    expect(total()).toHaveTextContent('0.000')
  })

  it('keeps the lines and the header after a refresh', async () => {
    const { api, user } = await openEditor('/material-receives/new')
    await user.type(box(/^PO no/), 'PO-KEEP')
    await addLine(user, 'cotton', '2', '3')
    await screen.findByRole('cell', { name: /Cotton yarn/ })

    cleanup()
    visit('/material-receives/new')

    expect(await screen.findByRole('cell', { name: /Cotton yarn/ })).toBeInTheDocument()
    expect(box(/^PO no/)).toHaveValue('PO-KEEP')
    // Only the first visit cleared the draft lines.
    expect(api.actions().filter((action) => action === 'clear')).toHaveLength(1)
  })

  it('does not replace unsaved changes without asking', async () => {
    const { api, user, router } = await openEditor('/material-receives/new')
    await addLine(user, 'cotton', '2', '3')
    await screen.findByRole('cell', { name: /Cotton yarn/ })

    await router.navigate('/material-receives')
    expect(await screen.findByText(/You have unsaved changes to/)).toBeInTheDocument()
    await user.click(await screen.findByRole('link', { name: 'Open MRR 00000005' }))

    expect(await screen.findByRole('heading', { name: 'You have unsaved changes' })).toBeInTheDocument()
    expect(api.actions()).not.toContain('begin-edit')

    await press(user, 'Discard them')
    expect(await screen.findByDisplayValue('PO-5')).toBeInTheDocument()
    expect(api.actions()).toContain('begin-edit')
  })

  it('discards unsaved changes from the list', async () => {
    const { api, user, router } = await openEditor('/material-receives/new')
    await addLine(user, 'cotton', '2', '3')
    await screen.findByRole('cell', { name: /Cotton yarn/ })
    await router.navigate('/material-receives')

    await user.click(await screen.findByRole('button', { name: 'Discard' }))

    await expect.poll(() => screen.queryByText(/You have unsaved changes to/)).toBeNull()
    expect(api.lines()).toEqual([])
  })

  it('asks before "Another MRR" drops unsaved changes', async () => {
    const { api, user } = await openEditor('/material-receives/new')
    await addLine(user, 'cotton', '2', '3')
    await screen.findByRole('cell', { name: /Cotton yarn/ })

    await press(user, 'Another MRR')
    await pressInDialog(user, 'Discard and start')

    expect(await screen.findByText('No lines yet')).toBeInTheDocument()
    expect(api.actions().filter((action) => action === 'clear')).toHaveLength(2)
  })

  it('refuses to add to a draft that another tab has taken over', async () => {
    const { api, user } = await openEditor('/material-receives/new')
    localStorage.setItem('erp-mrr-draft-1', JSON.stringify({ materialReceiveId: 5, dirty: false }))

    await addLine(user, 'cotton', '2', '3')

    expect(await screen.findByText(/in a different tab/)).toBeInTheDocument()
    expect(api.actions()).not.toContain('save-line')
  })

  it('deletes a saved receive after asking', async () => {
    const { api, user } = await openEditor('/material-receives/5')

    await press(user, 'Delete')
    await pressInDialog(user, 'Delete')

    await dialogToClose()
    expect(await screen.findByText('Material receive deleted.')).toBeInTheDocument()
    expect(await screen.findByText('No material receive records found.')).toBeInTheDocument()
    expect(api.actions()).toEqual(['begin-edit', 'delete', 'clear'])
  })

  it('says why a billed receive cannot be deleted', async () => {
    const { user } = await openEditor('/material-receives/5')
    const reason = 'This material receive is on a supplier bill, so it cannot be deleted.'
    server.use(http.delete(`${API}/delete-material-receive/:id`, () => apiError(500, reason)))

    await press(user, 'Delete')
    await pressInDialog(user, 'Delete')

    expect(await within(screen.getByRole('dialog')).findByText(reason)).toBeInTheDocument()
  })

  it('shows why saving was refused and keeps what was typed', async () => {
    const { user } = await openEditor('/material-receives/5')
    server.use(http.post(`${API}/save-material-receive`, () => apiError(500, 'Account must be under map code 0005.')))

    await press(user, 'Save')

    expect(await screen.findByText('Account must be under map code 0005.')).toBeInTheDocument()
    expect(box(/^PO no/)).toHaveValue('PO-5')
  })

  it('says when a receive does not exist', async () => {
    server.use(...createMrrApi().handlers, http.get(`${API}/get-material-receive-by-id/:id`, () => ok(null)))
    visit('/material-receives/999')

    expect(await screen.findByText('Material receive not found.')).toBeInTheDocument()
  })
})
