import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http } from 'msw'
import { useState } from 'react'
import { describe, expect, it } from 'vitest'
import { apiError, ok } from '@/test/fakeApi'
import { server } from '@/test/server'
import AccountSelect from '../components/AccountSelect'

const URL = '/api/accounting/chart-of-accounts/gl-accounts'

const accounts = [
  { accountId: 11, accountCode: '02060001', accountName: 'Cash AC', mapCode: '0002' },
  { accountId: 17, accountCode: '02010001', accountName: 'Finished Goods', mapCode: '0005' },
]

function Harness({ initial = '', ...props }) {
  const [value, setValue] = useState(initial)
  return <AccountSelect {...props} value={value} onChange={(event) => setValue(event.target.value)} />
}

function renderSelect(props) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } })
  render(
    <QueryClientProvider client={client}>
      <Harness {...props} />
    </QueryClientProvider>,
  )
  return userEvent.setup()
}

const select = () => screen.getByRole('combobox', { name: 'Account' })

describe('AccountSelect', () => {
  it('lists the GL accounts by code and name and reports the chosen id', async () => {
    server.use(http.get(URL, () => ok(accounts)))
    const user = renderSelect()
    expect(select()).toBeDisabled()

    await screen.findByRole('option', { name: '02060001 to Cash AC' })
    await user.selectOptions(select(), '02010001 to Finished Goods')

    expect(select()).toHaveValue('17')
  })

  it('keeps a value given before the accounts have arrived', async () => {
    server.use(http.get(URL, () => ok(accounts)))
    renderSelect({ initial: '17' })

    await screen.findByRole('option', { name: '02010001 to Finished Goods' })

    expect(select()).toHaveValue('17')
  })

  it('can be narrowed to some accounts', async () => {
    server.use(http.get(URL, () => ok(accounts)))
    renderSelect({ filter: (account) => account.mapCode === '0005' })

    await screen.findByRole('option', { name: '02010001 to Finished Goods' })

    expect(screen.queryByRole('option', { name: '02060001 to Cash AC' })).toBeNull()
  })

  it('says when there are none', async () => {
    server.use(http.get(URL, () => ok([])))
    renderSelect()

    expect(await screen.findByRole('option', { name: 'No accounts found' })).toBeInTheDocument()
  })

  it('shows why the accounts could not be read and can try again', async () => {
    server.use(http.get(URL, () => apiError(403, 'Not allowed here.')))
    const user = renderSelect()
    expect(await screen.findByText('Not allowed here.')).toBeInTheDocument()

    server.use(http.get(URL, () => ok(accounts)))
    await user.click(screen.getByRole('button', { name: 'Retry' }))

    expect(await screen.findByRole('option', { name: '02060001 to Cash AC' })).toBeInTheDocument()
  })
})
