import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it } from 'vitest'
import { ROLES } from '@/shared/auth'
import { renderApp, signInAs } from '@/test/renderApp'
import { server } from '@/test/server'
import { dialog, dialogToClose, openPage, press, pressInDialog, rowOf } from '@/test/ui'
import { createVoucherApi } from './fakeVoucherApi'

let api

beforeEach(() => {
  api = createVoucherApi()
  localStorage.clear()
})

/** Opens a screen that has no table to wait for. */
function open(path, roleCode = ROLES.VOUCHER_CLERK) {
  server.use(...api.handlers)
  signInAs(roleCode)
  const app = renderApp(path)
  return { user: userEvent.setup(), ...app }
}

const pick = (user, label, option) => user.selectOptions(screen.getByRole('combobox', { name: label }), option)
const box = (name) => screen.getByRole('textbox', { name })
const saveButton = () => screen.getByRole('button', { name: 'Save voucher' })

async function addLine(user, { account, debit, credit }) {
  await screen.findByRole('option', { name: account })
  await pick(user, /^Account head/, account)
  if (debit) await user.type(box('Debit'), debit)
  if (credit) await user.type(box('Credit'), credit)
  await addTypedLine(user)
}

/** Presses "Add line" and waits for the form to empty. */
async function addTypedLine(user) {
  await press(user, 'Add line')
  await expect.poll(() => box('Debit').value + box('Credit').value).toBe('')
}

describe('voucher entry', () => {
  it('saves a voucher once debit and credit are equal', async () => {
    const { user, router } = open('/vouchers/new')

    await screen.findByRole('option', { name: 'JV to Journal Voucher' })
    await pick(user, /^Voucher type/, 'JV to Journal Voucher')
    await user.type(box(/^Voucher no/), 'JV-100')
    await addLine(user, { account: '04020002 to Echotex', debit: '250.50' })

    expect(await screen.findByText('Out of balance by 250.50')).toBeInTheDocument()
    expect(saveButton()).toBeDisabled()

    await pick(user, /^Account head/, '02060001 to Cash AC')
    await press(user, 'Use the difference as credit: 250.50')
    await addTypedLine(user)

    expect(await screen.findByText('Balanced')).toBeInTheDocument()
    await user.click(saveButton())

    await expect.poll(() => router.state.location.pathname).toBe('/vouchers')
    expect(api.sent('save')[0].body).toMatchObject({
      voucherId: 0,
      voucherTypeId: 5,
      voucherNo: 'JV-100',
      postNo: '0000000009',
      paymentModeId: null,
      chequeNo: '',
    })
    expect(api.sent('line').map((each) => [each.body.debitAmount, each.body.creditAmount])).toEqual([
      [250.5, 0],
      [0, 250.5],
    ])
    expect(localStorage.getItem('erp-voucher-draft-1')).toBeNull()
  })

  it('asks for cheque details and the mapped pay modes on a bank payment', async () => {
    const { user } = open('/vouchers/new')

    await screen.findByRole('option', { name: 'BP to Bank Payment' })
    expect(screen.queryByRole('textbox', { name: 'Cheque no' })).not.toBeInTheDocument()

    await pick(user, /^Voucher type/, 'BP to Bank Payment')

    expect(box('Cheque no')).toBeInTheDocument()
    const modes = screen.getByRole('combobox', { name: 'Pay mode' })
    await expect.poll(() => within(modes).queryByRole('option', { name: 'Cash' })).toBeNull()
    expect(within(modes).getByRole('option', { name: 'Cheque' })).toBeInTheDocument()
  })

  it('pays part of a pending bill', async () => {
    const { user } = open('/vouchers/new', ROLES.ACCOUNT_MANAGER)

    await screen.findByRole('option', { name: 'BP to Bank Payment' })
    await pick(user, /^Voucher type/, 'BP to Bank Payment')
    await screen.findByRole('option', { name: '04020002 to Echotex' })

    await press(user, /^Select bill/)
    expect(screen.getByRole('alert')).toHaveTextContent('Select an account first.')

    await pick(user, /^Account head/, '04020002 to Echotex')
    await screen.findByLabelText('1 pending')
    await press(user, /^Select bill/)
    await pressInDialog(user, 'Select bill 0000000003')
    await dialogToClose()

    expect(box('Debit')).toHaveValue('800')
    expect(screen.getByText('This pays the bill in full.')).toBeInTheDocument()

    await user.clear(box('Debit'))
    await user.type(box('Debit'), '300')
    expect(screen.getByText('Part payment: 500.00 will remain.')).toBeInTheDocument()
    await press(user, 'Add line')

    await screen.findByText('Pays ref 0000000003')
    expect(api.sent('line')[0].body).toMatchObject({
      debitAmount: 300,
      billReferenceNo: '0000000003',
      billDetailNo: '30',
      billKey: '0000000003|16|30',
      billNo: 'INV-9',
    })
  })

  it('shows why a voucher was rejected and sends it again', async () => {
    const { user, router } = open('/vouchers/2')

    expect(await screen.findByText('Wrong account.')).toBeInTheDocument()
    await screen.findByRole('button', { name: 'Edit line 1' })
    await user.click(saveButton())

    await expect.poll(() => router.state.location.pathname).toBe('/vouchers')
    expect(api.sent('begin-edit')[0].body).toBe(2)
    expect(api.sent('save')[0].body).toMatchObject({ voucherId: 2, postNo: '0000000002', voucherNo: 'V-2' })
  })

  it('shows what the server refused', async () => {
    const { user } = open('/vouchers/1')

    await screen.findByRole('button', { name: 'Edit line 1' })
    await user.clear(box(/^Voucher no/))
    await user.type(box(/^Voucher no/), 'TAKEN')
    await user.click(saveButton())

    expect(await screen.findByText('Voucher number already exists for this voucher type.')).toBeInTheDocument()
  })

  it('deletes a voucher after asking', async () => {
    const { user, router } = open('/vouchers/1')

    await screen.findByRole('button', { name: 'Edit line 1' })
    await press(user, 'Delete')
    await pressInDialog(user, 'Delete')

    await expect.poll(() => router.state.location.pathname).toBe('/vouchers')
    expect(api.sent('delete')[0].body).toBe(1)
  })

  it('shows an approved voucher without touching the draft lines', async () => {
    open('/vouchers/3')

    expect(await screen.findByText('Approved vouchers cannot be edited.')).toBeInTheDocument()
    expect(await screen.findByRole('table', { name: 'Voucher lines' })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Save voucher' })).not.toBeInTheDocument()
    expect(api.received).toEqual([])
  })

  it('does not replace unsaved work on another voucher without asking', async () => {
    localStorage.setItem(
      'erp-voucher-draft-1',
      JSON.stringify({ voucherId: 2, voucherNo: 'V-2', dirty: true, values: null }),
    )
    open('/vouchers/1')

    expect(await screen.findByText('voucher V-2')).toBeInTheDocument()
    expect(api.received).toEqual([])
  })
})

describe('who may change a voucher', () => {
  const PAYS = 'This voucher pays a bill, so only an account manager or administrator can change it.'

  it('offers a voucher clerk no bills to pay', async () => {
    const { user } = open('/vouchers/new')

    await screen.findByRole('option', { name: 'BP to Bank Payment' })
    await pick(user, /^Voucher type/, 'BP to Bank Payment')
    await addLine(user, { account: '04020002 to Echotex', debit: '100' })

    expect(screen.queryByRole('button', { name: /^Select bill/ })).not.toBeInTheDocument()
    expect(api.sent('line')[0].body).toMatchObject({ billReferenceNo: '', billDetailNo: '' })
  })

  it('shows a voucher that pays a bill to a clerk without opening it for changes', async () => {
    api = createVoucherApi({ paysBill: true })
    open('/vouchers/1')

    expect(await screen.findByText(PAYS)).toBeInTheDocument()
    expect(await screen.findByRole('table', { name: 'Voucher lines' })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Save voucher' })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Delete' })).not.toBeInTheDocument()
    expect(api.received).toEqual([])
  })

  it('lets an account manager change a voucher that pays a bill', async () => {
    api = createVoucherApi({ paysBill: true })
    open('/vouchers/1', ROLES.ACCOUNT_MANAGER)

    expect(await screen.findByRole('button', { name: 'Edit line 1' })).toBeInTheDocument()
    expect(screen.queryByText(PAYS)).not.toBeInTheDocument()
    expect(api.sent('begin-edit')[0].body).toBe(1)
  })

  it('only shows a voucher to a role that does not enter them', async () => {
    open('/vouchers/1', ROLES.ACCOUNTANT_SENIOR)

    expect(await screen.findByText('Your role can view vouchers but not change them.')).toBeInTheDocument()
    expect(await screen.findByRole('table', { name: 'Voucher lines' })).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Save voucher' })).not.toBeInTheDocument()
    expect(api.received).toEqual([])
  })

  it('offers such a role no way to start one', async () => {
    await openPage('/vouchers', api.handlers, ROLES.ACCOUNTANT_SENIOR)

    expect(screen.queryByRole('link', { name: 'New voucher' })).not.toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'View voucher 0000000001' })).toBeInTheDocument()
  })

  it('refuses such a role the new voucher screen', async () => {
    open('/vouchers/new', ROLES.ACCOUNTANT_SENIOR)

    expect(await screen.findByRole('heading', { name: 'Access denied' })).toBeInTheDocument()
    expect(api.received).toEqual([])
  })
})

describe('voucher list and approval', () => {
  it('lists vouchers with their status', async () => {
    const user = await openPage('/vouchers', api.handlers, ROLES.VOUCHER_CLERK)

    expect(within(rowOf('V-2')).getByText('Wrong account.')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'View voucher 0000000003' })).toBeInTheDocument()

    await press(user, 'Approved')
    await expect.poll(() => screen.queryByRole('cell', { name: 'V-1' })).toBeNull()
  })

  it('approves from the review page', async () => {
    const user = await openPage('/voucher-approval', api.handlers, ROLES.ACCOUNTANT_SENIOR)
    expect(screen.queryByRole('cell', { name: 'V-2' })).not.toBeInTheDocument()

    await user.click(screen.getByRole('link', { name: 'Review voucher 0000000001' }))
    await screen.findByRole('table', { name: 'Voucher lines' })
    await press(user, 'Approve')
    await pressInDialog(user, 'Approve')

    expect(await screen.findByText('Voucher approved.')).toBeInTheDocument()
    expect(api.sent('approve')[0].body).toBe(1)
    expect(await screen.findByRole('link', { name: 'Back to vouchers awaiting approval' })).toBeInTheDocument()
  })

  it('needs a reason to reject', async () => {
    const user = await openPage('/voucher-approval', api.handlers, ROLES.ACCOUNTANT_SENIOR)

    await press(user, 'Reject voucher 0000000001')
    await pressInDialog(user, 'Reject voucher')
    expect(within(dialog()).getByText('Rejection reason is required.')).toBeInTheDocument()

    await user.type(within(dialog()).getByRole('textbox'), 'Please correct the amount.')
    await pressInDialog(user, 'Reject voucher')

    expect(await screen.findByText('Voucher rejected.')).toBeInTheDocument()
    expect(api.sent('reject')[0].body).toEqual({ rejectionReason: 'Please correct the amount.' })
    expect(await screen.findByText('No vouchers pending approval.')).toBeInTheDocument()
  })
})
