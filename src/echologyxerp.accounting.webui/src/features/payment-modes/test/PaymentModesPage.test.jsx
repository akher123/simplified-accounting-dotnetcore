import { screen, within } from '@testing-library/react'
import { http } from 'msw'
import { describe, expect, it } from 'vitest'
import { ROLES } from '@/shared/auth'
import { apiError } from '@/test/fakeApi'
import { renderApp, signInAs } from '@/test/renderApp'
import { server } from '@/test/server'
import { dialog, dialogToClose, field, fill, openPage, press, pressInDialog, rowOf } from '@/test/ui'
import { API, createPaymentModeApi } from './handlers'

async function open(rows) {
  const api = createPaymentModeApi(rows)
  const user = await openPage('/payment-modes', api.handlers, ROLES.VOUCHER_CLERK)

  return { ...api, user }
}

describe('payment modes', () => {
  it('lists the modes', async () => {
    await open()

    expect(within(rowOf('CASH')).getByText('Cash payment')).toBeInTheDocument()
  })

  it('says when there are none', async () => {
    await open([])

    expect(screen.getByText('No payment modes found.')).toBeInTheDocument()
  })

  it('shows why the list could not be loaded', async () => {
    server.use(http.get(`${API}/get-payment-modes`, () => apiError(400, 'The database is not available.')))
    signInAs(ROLES.VOUCHER_CLERK)
    renderApp('/payment-modes')

    expect(await screen.findByRole('alert')).toHaveTextContent('The database is not available.')
    expect(screen.getByRole('button', { name: 'Try again' })).toBeInTheDocument()
  })

  it('validates, then adds a mode', async () => {
    const { user, received } = await open()

    await press(user, 'Add payment mode')
    await pressInDialog(user, 'Save payment mode')
    expect(await within(dialog()).findByText('Code is required.')).toBeInTheDocument()
    expect(within(dialog()).getByText('Name is required.')).toBeInTheDocument()
    expect(field('Code')).toHaveAttribute('maxlength', '10')
    expect(received).toEqual([])

    await fill(user, 'Code', ' CHQ ')
    await fill(user, /^Name/, 'Cheque')
    await pressInDialog(user, 'Save payment mode')

    await dialogToClose()
    expect(received).toEqual([
      { method: 'POST', body: { modeCode: 'CHQ', modeName: 'Cheque', shortName: '', remarks: '' } },
    ])
    expect(await screen.findByRole('cell', { name: 'Cheque' })).toBeInTheDocument()
  })

  it('edits by id', async () => {
    const { user, received } = await open()

    await press(user, 'Edit CASH')
    await fill(user, /^Name/, 'Cash in hand')
    await pressInDialog(user, 'Save payment mode')

    await dialogToClose()
    expect(received).toMatchObject([{ method: 'PUT', id: 1, body: { modeName: 'Cash in hand' } }])
    expect(screen.getByText('Payment mode updated.')).toBeInTheDocument()
  })

  it('keeps the mode and says why it cannot be deleted', async () => {
    const { user } = await open()
    const message = 'This payment mode cannot be deleted.'
    server.use(http.delete(`${API}/delete-payment-mode/:id`, () => apiError(409, message)))

    await press(user, 'Delete CASH')
    await pressInDialog(user, 'Delete')

    expect(await within(dialog()).findByRole('alert')).toHaveTextContent(message)
    await pressInDialog(user, 'Cancel')
    await dialogToClose()
    expect(screen.getByRole('cell', { name: 'Cash payment' })).toBeInTheDocument()
  })

  it('deletes after confirming', async () => {
    const { user, received } = await open()

    await press(user, 'Delete CASH')
    await pressInDialog(user, 'Delete')

    await dialogToClose()
    expect(received).toEqual([{ method: 'DELETE', id: 1 }])
    expect(await screen.findByText('No payment modes found.')).toBeInTheDocument()
  })
})
