import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http } from 'msw'
import { describe, expect, it } from 'vitest'
import { ROLES } from '@/shared/auth'
import { renderApp, signInAs } from '@/test/renderApp'
import { server } from '@/test/server'
import { apiError, createCurrencyApi } from './handlers'

const API = '*/api/accounting/currencies'

async function openPage(rows) {
  const api = createCurrencyApi(rows)
  server.use(...api.handlers)
  signInAs(ROLES.VOUCHER_CLERK)
  renderApp('/currencies')
  await screen.findByRole('table')

  return { ...api, user: userEvent.setup() }
}

const rowOf = (code) => screen.getByRole('cell', { name: code }).closest('tr')
const dialog = () => screen.getByRole('dialog')
const field = (label) => within(dialog()).getByLabelText(label, { exact: false })
const save = (user) => user.click(within(dialog()).getByRole('button', { name: 'Save currency' }))
const dialogToClose = () => expect.poll(() => screen.queryByRole('dialog')).toBeNull()

async function fill(user, label, value) {
  await user.clear(field(label))
  await user.type(field(label), value)
}

describe('currency list', () => {
  it('shows a loading state, then the currencies with six-decimal rates', async () => {
    server.use(...createCurrencyApi().handlers)
    signInAs(ROLES.VOUCHER_CLERK)
    renderApp('/currencies')

    expect(screen.getByText('Loading…')).toBeInTheDocument()
    await screen.findByRole('table')
    expect(within(rowOf('USD')).getByText('1,234.500000')).toBeInTheDocument()
    expect(within(rowOf('USD')).getByText('Bank rate')).toBeInTheDocument()
  })

  it('says when there are none', async () => {
    await openPage([])

    expect(screen.getByText('No currencies found.')).toBeInTheDocument()
  })

  it('shows a server error and loads again on request', async () => {
    const message = 'The database is not available.'
    // A 4xx is not retried automatically, which keeps this test quick.
    server.use(http.get(`${API}/get-currencies`, () => apiError(400, message), { once: true }))
    signInAs(ROLES.VOUCHER_CLERK)
    renderApp('/currencies')

    expect(await screen.findByRole('alert')).toHaveTextContent(message)
    expect(screen.queryByText('No currencies found.')).not.toBeInTheDocument()

    server.use(...createCurrencyApi().handlers)
    await userEvent.click(screen.getByRole('button', { name: 'Try again' }))

    expect(await screen.findByRole('cell', { name: 'USD' })).toBeInTheDocument()
  })
})

describe('adding a currency', () => {
  it('validates before calling the API', async () => {
    const { user, received } = await openPage()

    await user.click(screen.getByRole('button', { name: 'Add currency' }))
    expect(field('Exchange rate')).toHaveValue('1.000000')
    await fill(user, 'Exchange rate', '0')
    await save(user)

    expect(await within(dialog()).findByText('Currency code is required.')).toBeInTheDocument()
    expect(within(dialog()).getByText('Currency name is required.')).toBeInTheDocument()
    expect(within(dialog()).getByText('Exchange rate must be greater than zero.')).toBeInTheDocument()
    expect(received).toEqual([])
  })

  it.each(['abc', '1.1234567', '-2'])('rejects the exchange rate %s', async (rate) => {
    const { user, received } = await openPage()

    await user.click(screen.getByRole('button', { name: 'Add currency' }))
    await fill(user, 'Exchange rate', rate)
    await save(user)

    expect(await within(dialog()).findByText(/at most 9 whole digits and 6 decimals/)).toBeInTheDocument()
    expect(received).toEqual([])
  })

  it('saves trimmed values, closes, confirms and refreshes the list', async () => {
    const { user, received } = await openPage()

    await user.click(screen.getByRole('button', { name: 'Add currency' }))
    await fill(user, 'Currency code', '  EUR ')
    await fill(user, 'Currency name', 'Euro')
    await fill(user, 'Exchange rate', '1,310.25')
    await save(user)

    await dialogToClose()
    expect(received).toEqual([
      { method: 'POST', body: { currencyCode: 'EUR', currencyName: 'Euro', exchangeRate: 1310.25, remarks: '' } },
    ])
    expect(screen.getByText('Currency added.')).toBeInTheDocument()
    expect(await screen.findByRole('cell', { name: 'EUR' })).toBeInTheDocument()
  })

  it('keeps the form open and shows why the server refused', async () => {
    const { user } = await openPage()
    server.use(http.post(`${API}/create-currency`, () => apiError(409, 'A currency with this code already exists.')))

    await user.click(screen.getByRole('button', { name: 'Add currency' }))
    await fill(user, 'Currency code', 'USD')
    await fill(user, 'Currency name', 'Duplicate')
    await save(user)

    expect(await within(dialog()).findByRole('alert')).toHaveTextContent('A currency with this code already exists.')
    expect(field('Currency code')).toHaveValue('USD')
    expect(screen.queryByText('Currency added.')).not.toBeInTheDocument()
  })

  it('lists each validation message returned by the server', async () => {
    const { user } = await openPage()
    server.use(http.post(`${API}/create-currency`, () => apiError(400, 'First problem.<br>Second problem.')))

    await user.click(screen.getByRole('button', { name: 'Add currency' }))
    await fill(user, 'Currency code', 'EUR')
    await fill(user, 'Currency name', 'Euro')
    await save(user)

    expect(await within(dialog()).findByText('First problem.')).toBeInTheDocument()
    expect(within(dialog()).getByText('Second problem.')).toBeInTheDocument()
  })

  it('forgets the typed values after cancelling', async () => {
    const { user } = await openPage()

    await user.click(screen.getByRole('button', { name: 'Add currency' }))
    await fill(user, 'Currency code', 'EUR')
    await user.click(within(dialog()).getByRole('button', { name: 'Cancel' }))
    await dialogToClose()
    await user.click(screen.getByRole('button', { name: 'Add currency' }))

    expect(field('Currency code')).toHaveValue('')
  })
})

describe('editing a currency', () => {
  it('starts from the current values and saves by id', async () => {
    const { user, received } = await openPage()

    await user.click(screen.getByRole('button', { name: 'Edit USD' }))
    expect(field('Currency code')).toHaveValue('USD')
    expect(field('Exchange rate')).toHaveValue('1234.500000')
    expect(field('Remarks')).toHaveValue('Bank rate')
    await fill(user, 'Currency name', 'United States Dollar')
    await save(user)

    await dialogToClose()
    expect(received).toEqual([
      {
        method: 'PUT',
        id: 2,
        body: { currencyCode: 'USD', currencyName: 'United States Dollar', exchangeRate: 1234.5, remarks: 'Bank rate' },
      },
    ])
    expect(screen.getByText('Currency updated.')).toBeInTheDocument()
    expect(await screen.findByRole('cell', { name: 'United States Dollar' })).toBeInTheDocument()
  })
})

describe('deleting a currency', () => {
  const confirm = (user) => user.click(within(dialog()).getByRole('button', { name: 'Delete' }))

  it('asks first, and does nothing when cancelled', async () => {
    const { user, received } = await openPage()

    await user.click(screen.getByRole('button', { name: 'Delete USD' }))
    expect(dialog()).toHaveTextContent('Delete USD (US Dollar)?')
    await user.click(within(dialog()).getByRole('button', { name: 'Cancel' }))

    await dialogToClose()
    expect(received).toEqual([])
  })

  it('deletes and refreshes the list', async () => {
    const { user, received } = await openPage()

    await user.click(screen.getByRole('button', { name: 'Delete USD' }))
    await confirm(user)

    await dialogToClose()
    expect(received).toEqual([{ method: 'DELETE', id: 2 }])
    expect(screen.getByText('Currency deleted.')).toBeInTheDocument()
    await expect.poll(() => screen.queryByRole('cell', { name: 'USD' })).toBeNull()
  })

  it('explains a conflict and keeps the currency', async () => {
    const { user } = await openPage()
    const message = 'This currency cannot be deleted because it is used on vouchers.'
    server.use(http.delete(`${API}/delete-currency/:id`, () => apiError(409, message)))

    await user.click(screen.getByRole('button', { name: 'Delete USD' }))
    await confirm(user)

    expect(await within(dialog()).findByRole('alert')).toHaveTextContent(message)
    await user.click(within(dialog()).getByRole('button', { name: 'Cancel' }))
    await dialogToClose()
    expect(screen.getByRole('cell', { name: 'USD' })).toBeInTheDocument()
  })
})
