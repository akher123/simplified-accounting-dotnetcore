import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http } from 'msw'
import { describe, expect, it } from 'vitest'
import { ROLES } from '@/shared/auth'
import { apiError, ok } from '@/test/fakeApi'
import { renderApp, signInAs } from '@/test/renderApp'
import { server } from '@/test/server'

const API = '*/api/accounting'
const MAPPINGS = `${API}/voucher-type-payment-modes`

const types = [
  { voucherTypeId: 1, typeCode: 'CP', typeName: 'Cash Payment' },
  { voucherTypeId: 3, typeCode: 'BP', typeName: 'Bank Payment' },
]
const modes = [
  { paymentModeId: 1, modeCode: 'CASH', modeName: 'Cash' },
  { paymentModeId: 2, modeCode: 'CHQ', modeName: 'Cheque' },
]

function open({ paymentModes = modes, roleCode = ROLES.SYSTEM_ADMIN } = {}) {
  const idsByType = { 1: [1], 3: [2] }
  const received = []
  const listRows = () =>
    Object.entries(idsByType).flatMap(([typeId, ids]) =>
      ids.map((id) => ({
        ...types.find((type) => type.voucherTypeId === Number(typeId)),
        ...modes.find((mode) => mode.paymentModeId === id),
        voucherTypePaymentModeId: Number(typeId) * 10 + id,
      })),
    )

  server.use(
    http.get(`${API}/voucher-types/get-voucher-types`, () => ok(types)),
    http.get(`${API}/payment-modes/get-payment-modes`, () => ok(paymentModes)),
    http.get(`${MAPPINGS}/get-voucher-type-payment-modes-by-voucherTypeId`, () => ok(listRows())),
    http.get(`${MAPPINGS}/get-mapped-mode-ids`, ({ request }) =>
      ok(idsByType[new URL(request.url).searchParams.get('voucherTypeId')] ?? []),
    ),
    http.put(`${MAPPINGS}/set-mapped-modes`, async ({ request }) => {
      const body = await request.json()
      received.push(body)
      idsByType[body.voucherTypeId] = body.paymentModeIds
      return ok(true)
    }),
  )
  signInAs(roleCode)
  renderApp('/voucher-payment-mapping')

  return { received, user: userEvent.setup() }
}

const chooseType = async (user, name) => {
  await screen.findByRole('option', { name })
  await user.selectOptions(screen.getByRole('combobox', { name: 'Voucher type' }), name)
}
const checkbox = (name) => screen.findByRole('checkbox', { name })

describe('voucher payment mapping', () => {
  it('asks for a voucher type and lists the current mappings', async () => {
    open()

    expect(await screen.findByText('Select a voucher type to configure payment modes.')).toBeInTheDocument()
    expect(await screen.findByRole('cell', { name: 'Bank Payment' })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Save mappings' })).not.toBeInTheDocument()
  })

  it('starts from the saved modes of each type', async () => {
    const { user } = open()

    await chooseType(user, 'CP – Cash Payment')
    expect(await checkbox('CASH – Cash')).toBeChecked()
    expect(await checkbox('CHQ – Cheque')).not.toBeChecked()

    await chooseType(user, 'BP – Bank Payment')
    expect(await checkbox('CHQ – Cheque')).toBeChecked()
    expect(await checkbox('CASH – Cash')).not.toBeChecked()
  })

  it('saves the checked modes, including none', async () => {
    const { user, received } = open()

    await chooseType(user, 'CP – Cash Payment')
    await user.click(await checkbox('CHQ – Cheque'))
    await user.click(screen.getByRole('button', { name: 'Save mappings' }))
    expect(await screen.findByText('Payment mode mappings saved.')).toBeInTheDocument()

    await user.click(await checkbox('CASH – Cash'))
    await user.click(await checkbox('CHQ – Cheque'))
    await user.click(screen.getByRole('button', { name: 'Save mappings' }))

    await expect.poll(() => received.length).toBe(2)
    expect(received).toEqual([
      { voucherTypeId: 1, paymentModeIds: [1, 2] },
      { voucherTypeId: 1, paymentModeIds: [] },
    ])
  })

  it('keeps the checkboxes when saving fails', async () => {
    const { user } = open()
    server.use(http.put(`${MAPPINGS}/set-mapped-modes`, () => apiError(400, 'Invalid payment mode.')))

    await chooseType(user, 'CP – Cash Payment')
    await user.click(await checkbox('CHQ – Cheque'))
    await user.click(screen.getByRole('button', { name: 'Save mappings' }))

    expect(await screen.findByRole('alert')).toHaveTextContent('Mappings could not be saved.')
    expect(screen.getByRole('alert')).toHaveTextContent('Invalid payment mode.')
    expect(await checkbox('CHQ – Cheque')).toBeChecked()
  })

  it('shows other roles the saved modes without letting them change any', async () => {
    const { user } = open({ roleCode: ROLES.VOUCHER_CLERK })

    await chooseType(user, 'CP – Cash Payment')

    expect(await checkbox('CASH – Cash')).toBeChecked()
    expect(await checkbox('CASH – Cash')).toBeDisabled()
    expect(await checkbox('CHQ – Cheque')).toBeDisabled()
    expect(screen.queryByRole('button', { name: 'Save mappings' })).not.toBeInTheDocument()
  })

  it('sends the user to payment modes when there are none', async () => {
    const { user } = open({ paymentModes: [] })

    await chooseType(user, 'CP – Cash Payment')

    expect(await screen.findByText(/No payment modes exist for this company/)).toBeInTheDocument()
    const content = within(screen.getByRole('main'))
    expect(content.getByRole('link', { name: 'Payment modes' })).toHaveAttribute('href', '/payment-modes')
  })
})
