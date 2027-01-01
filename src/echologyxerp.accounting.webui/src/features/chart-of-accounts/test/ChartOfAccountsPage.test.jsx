import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http } from 'msw'
import { describe, expect, it } from 'vitest'
import { ROLES } from '@/shared/auth'
import { apiError, ok } from '@/test/fakeApi'
import { renderApp, signInAs } from '@/test/renderApp'
import { server } from '@/test/server'
import { dialogToClose, press, pressInDialog } from '@/test/ui'
import { createChartApi } from './fakeChartApi'

const API = '/api/accounting/chart-of-accounts'

function renderPage(handlers, roleCode = ROLES.SYSTEM_ADMIN) {
  server.use(...handlers)
  signInAs(roleCode)
  renderApp('/chart-of-accounts')

  return userEvent.setup()
}

async function openChart() {
  const api = createChartApi()
  const user = renderPage(api.handlers)
  await screen.findByRole('button', { name: 'Assets' })

  return { api, user }
}

const node = (name) => screen.getByRole('button', { name })
const noNode = (name) => screen.queryByRole('button', { name })
const nameBox = () => screen.getByRole('textbox', { name: /^Name/ })
const expand = async (user, ...names) => {
  for (const name of names) await press(user, `Expand ${name}`)
}
const typeName = async (user, value) => {
  await user.clear(nameBox())
  if (value) await user.type(nameBox(), value)
}

describe('ChartOfAccountsPage', () => {
  it('opens the categories and lets the user open and close branches', async () => {
    const { user } = await openChart()

    expect(node('Current Assets')).toBeInTheDocument()
    expect(noNode('Inventory')).toBeNull()

    await expand(user, 'Current Assets')
    expect(node('Inventory')).toBeInTheDocument()

    await press(user, 'Collapse Current Assets')
    expect(noNode('Inventory')).toBeNull()
  })

  it('searches the whole tree and says when nothing matches', async () => {
    const { user } = await openChart()
    const search = screen.getByRole('searchbox', { name: 'Search accounts' })

    await user.type(search, 'erq')
    expect(node('02070001--ERQ account')).toBeInTheDocument()
    expect(node('Cash at Bank')).toBeInTheDocument()
    expect(noNode('Inventory')).toBeNull()

    await user.clear(search)
    expect(noNode('Cash at Bank')).toBeNull()

    await user.type(search, 'nothing like it')
    expect(screen.getByText('No accounts match your search.')).toBeInTheDocument()
  })

  it('says when the chart is empty', async () => {
    renderPage([http.get(`${API}/tree`, () => ok([]))])

    expect(await screen.findByText('No accounts to display. Add category and class data in SQL.')).toBeInTheDocument()
  })

  it('shows why the chart could not be read and can try again', async () => {
    const user = renderPage([http.get(`${API}/tree`, () => apiError(403, 'Not allowed here.'))])
    expect(await screen.findByText('Not allowed here.')).toBeInTheDocument()

    server.use(...createChartApi().handlers)
    await press(user, 'Retry')

    expect(await screen.findByRole('button', { name: 'Assets' })).toBeInTheDocument()
  })

  it('offers no change for a category', async () => {
    const { user } = await openChart()

    await user.click(node('Assets'))

    expect(screen.getByText(/Nothing can be added or changed/)).toBeInTheDocument()
    expect(nameBox()).toBeDisabled()
    expect(noNode(/^Add /)).toBeNull()
    expect(noNode('Update')).toBeNull()
  })

  it('adds a main group under a class, shows it and clears the form', async () => {
    const { api, user } = await openChart()

    await user.click(node('Current Assets'))
    expect(screen.getByRole('textbox', { name: 'Code' })).toHaveValue('02')
    expect(screen.getByRole('textbox', { name: 'Parent' })).toHaveValue('1')

    await typeName(user, '  Receivables  ')
    await press(user, 'Add main group')

    expect(await screen.findByRole('button', { name: 'Receivables' })).toBeInTheDocument()
    expect(screen.getByText('Saved successfully.')).toBeInTheDocument()
    expect(screen.getByText('Select an account in the chart.')).toBeInTheDocument()
    expect(api.received).toEqual([
      {
        method: 'POST',
        body: {
          recordId: 2,
          controlCode: 'A',
          childControlCode: '',
          parentCode: '1',
          code: '02',
          mapCode: '',
          name: 'Receivables',
        },
      },
    ])
  })

  it('adds a GL account under a map', async () => {
    const { api, user } = await openChart()
    await expand(user, 'Current Assets', 'Inventory')

    await user.click(node('Stock'))
    await typeName(user, 'Yarn Store')
    await press(user, 'Add GL')

    expect(await screen.findByRole('button', { name: 'Yarn Store' })).toBeInTheDocument()
    expect(api.received[0].body).toMatchObject({
      recordId: 16,
      controlCode: 'N',
      childControlCode: 'G',
      code: '02010005',
      mapCode: '0005',
    })
  })

  it('renames an account', async () => {
    const { api, user } = await openChart()
    await expand(user, 'Current Assets')

    await user.click(node('Inventory'))
    expect(nameBox()).toHaveValue('Inventory')
    await typeName(user, 'Stores')
    await press(user, 'Update')

    expect(await screen.findByRole('button', { name: 'Stores' })).toBeInTheDocument()
    expect(screen.getByText('Updated successfully.')).toBeInTheDocument()
    expect(api.received[0]).toMatchObject({ method: 'PUT', body: { recordId: 4, controlCode: 'M', name: 'Stores' } })
  })

  it('requires a name and does not save on Enter', async () => {
    const { api, user } = await openChart()
    await user.click(node('Current Assets'))

    await typeName(user, '')
    await press(user, 'Add main group')
    expect(await screen.findByText('Name is required.')).toBeInTheDocument()

    await user.type(nameBox(), 'Receivables{Enter}')

    expect(api.received).toEqual([])
  })

  it('keeps the typed name and shows why the server refused it', async () => {
    const { user } = await openChart()
    server.use(http.post(`${API}/create`, () => apiError(500, "Group name 'Inventory' already exists.")))

    await user.click(node('Current Assets'))
    await typeName(user, 'Inventory')
    await press(user, 'Add main group')

    expect(await screen.findByText("Group name 'Inventory' already exists.")).toBeInTheDocument()
    expect(nameBox()).toHaveValue('Inventory')
  })

  it('deletes a GL account after asking', async () => {
    const { api, user } = await openChart()
    await expand(user, 'Current Assets', 'Cash at Bank', 'IFIC Bank')

    await user.click(node('02070001--ERQ account'))
    await press(user, 'Delete GL')
    await pressInDialog(user, 'Delete')

    await dialogToClose()
    expect(noNode('02070001--ERQ account')).toBeNull()
    expect(screen.getByText('GL account deleted.')).toBeInTheDocument()
    expect(screen.getByText('Select an account in the chart.')).toBeInTheDocument()
    expect(api.received).toEqual([{ method: 'DELETE', id: 12 }])
  })

  it('says why an account with transactions cannot be deleted', async () => {
    const { user } = await openChart()
    const reason = 'Transactions exist for this account. It cannot be deleted.'
    server.use(http.delete(`${API}/delete/:id`, () => apiError(500, reason)))
    await expand(user, 'Current Assets', 'Cash at Bank', 'IFIC Bank')

    await user.click(node('02070001--ERQ account'))
    await press(user, 'Delete GL')
    await pressInDialog(user, 'Delete')

    expect(await within(screen.getByRole('dialog')).findByText(reason)).toBeInTheDocument()
  })

  it('lets other roles look at an account but not change it', async () => {
    const user = renderPage(createChartApi().handlers, ROLES.VOUCHER_CLERK)
    await screen.findByRole('button', { name: 'Assets' })

    await user.click(node('Current Assets'))

    expect(screen.getByRole('textbox', { name: 'Code' })).toHaveValue('02')
    expect(nameBox()).toHaveAttribute('readonly')
    expect(noNode(/^Add /)).toBeNull()
    expect(noNode('Update')).toBeNull()
    expect(noNode('Delete GL')).toBeNull()
    expect(screen.queryByText(/Nothing can be added or changed/)).not.toBeInTheDocument()
  })
})
