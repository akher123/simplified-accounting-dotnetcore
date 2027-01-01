import { screen, within } from '@testing-library/react'
import { http } from 'msw'
import { describe, expect, it } from 'vitest'
import { apiError, createCrudApi } from '@/test/fakeApi'
import { server } from '@/test/server'
import { dialog, dialogToClose, field, fill, openPage, press, pressInDialog } from '@/test/ui'

const API = '*/api/accounting/voucher-types'

async function open() {
  const api = createCrudApi({
    base: API,
    paths: { list: 'get-voucher-types', create: 'create', update: 'update-voucher-type', remove: 'delete-voucher-type' },
    idKey: 'voucherTypeId',
    initial: [{ voucherTypeId: 5, typeCode: 'JV', typeName: 'Journal', remarks: null }],
  })
  const user = await openPage('/voucher-types', api.handlers)

  return { ...api, user }
}

describe('voucher types', () => {
  it('adds a type through the create endpoint', async () => {
    const { user, received } = await open()

    await press(user, 'Add voucher type')
    expect(field('Remarks')).toHaveAttribute('maxlength', '50')
    await fill(user, 'Code', 'PV')
    await fill(user, 'Name', 'Payment voucher')
    await pressInDialog(user, 'Save voucher type')

    await dialogToClose()
    expect(received).toEqual([{ method: 'POST', body: { typeCode: 'PV', typeName: 'Payment voucher', remarks: '' } }])
    expect(await screen.findByRole('cell', { name: 'Payment voucher' })).toBeInTheDocument()
  })

  it('shows that a code is taken and keeps the form open', async () => {
    const { user } = await open()
    const message = 'A voucher type with this code already exists.'
    server.use(http.post(`${API}/create`, () => apiError(409, message)))

    await press(user, 'Add voucher type')
    await fill(user, 'Code', 'JV')
    await fill(user, 'Name', 'Again')
    await pressInDialog(user, 'Save voucher type')

    expect(await within(dialog()).findByRole('alert')).toHaveTextContent(message)
  })

  it('edits and deletes by id', async () => {
    const { user, received } = await open()

    await press(user, 'Edit JV')
    await fill(user, 'Remarks', 'Adjustments')
    await pressInDialog(user, 'Save voucher type')
    await dialogToClose()
    await press(user, 'Delete JV')
    await pressInDialog(user, 'Delete')
    await dialogToClose()

    expect(received).toMatchObject([
      { method: 'PUT', id: 5, body: { remarks: 'Adjustments' } },
      { method: 'DELETE', id: 5 },
    ])
    expect(await screen.findByText('No voucher types found.')).toBeInTheDocument()
  })
})
