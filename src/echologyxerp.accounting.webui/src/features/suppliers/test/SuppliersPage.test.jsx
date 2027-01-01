import { screen, within } from '@testing-library/react'
import { http } from 'msw'
import { describe, expect, it } from 'vitest'
import { createCrudApi, ok } from '@/test/fakeApi'
import { dialog, dialogToClose, fill, openPage, press, pressInDialog, rowOf } from '@/test/ui'

const API = '*/api/accounting/suppliers'

const suppliers = [
  { supplierID: 1, supplierName: 'Acme', email: 'a@acme.test', city: 'Dhaka', isActive: true },
  { supplierID: 2, supplierName: 'Old Mill', email: null, city: null, isActive: false },
]

async function open() {
  const api = createCrudApi({
    base: API,
    paths: { list: 'get-suppliers', create: 'create-supplier', update: 'update-supplier', remove: 'delete-supplier' },
    idKey: 'supplierID',
    initial: suppliers,
    toRow: (body) => ({ ...body, isActive: true }),
  })
  // The list leaves inactive suppliers out unless they are asked for.
  const list = http.get(`${API}/get-suppliers`, ({ request }) => {
    const all = new URL(request.url).searchParams.get('includeInactive') === 'true'
    return ok(api.rows().filter((row) => all || row.isActive))
  })
  const user = await openPage('/suppliers', [list, ...api.handlers])

  return { ...api, user }
}

describe('suppliers', () => {
  it('shows inactive suppliers only on request, without buttons', async () => {
    const { user } = await open()
    expect(screen.queryByText('Old Mill')).not.toBeInTheDocument()

    await user.click(screen.getByRole('checkbox', { name: 'Include inactive' }))

    const row = (await screen.findByRole('cell', { name: /Old Mill/ })).closest('tr')
    expect(within(row).getByText('Inactive')).toBeInTheDocument()
    expect(within(row).queryByRole('button')).not.toBeInTheDocument()
  })

  it('checks the name and the email address', async () => {
    const { user, received } = await open()

    await press(user, 'Add supplier')
    await fill(user, 'Email', 'not-an-address')
    await pressInDialog(user, 'Save supplier')

    expect(await within(dialog()).findByText('Supplier name is required.')).toBeInTheDocument()
    expect(within(dialog()).getByText('Enter a valid email address.')).toBeInTheDocument()
    expect(received).toEqual([])
  })

  it('adds a supplier without an email address', async () => {
    const { user, received } = await open()

    await press(user, 'Add supplier')
    await fill(user, 'Supplier name', 'Beta Traders')
    await pressInDialog(user, 'Save supplier')

    await dialogToClose()
    expect(received).toEqual([
      {
        method: 'POST',
        body: {
          supplierName: 'Beta Traders',
          contactPerson: '',
          phone: '',
          email: null,
          address: '',
          city: '',
          country: '',
        },
      },
    ])
  })

  it('edits by supplierID', async () => {
    const { user, received } = await open()

    await press(user, 'Edit Acme')
    await fill(user, 'City', 'Gazipur')
    await pressInDialog(user, 'Save supplier')

    await dialogToClose()
    expect(received).toMatchObject([{ method: 'PUT', id: 1, body: { city: 'Gazipur', email: 'a@acme.test' } }])
    expect(within(rowOf('Acme')).getByText('Gazipur')).toBeInTheDocument()
  })

  it('deletes after confirming', async () => {
    const { user, received } = await open()

    await press(user, 'Delete Acme')
    expect(dialog()).toHaveTextContent('marked inactive')
    await pressInDialog(user, 'Delete')

    await dialogToClose()
    expect(received).toEqual([{ method: 'DELETE', id: 1 }])
    expect(await screen.findByText('No suppliers found.')).toBeInTheDocument()
  })
})
