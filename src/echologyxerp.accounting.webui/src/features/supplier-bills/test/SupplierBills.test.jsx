import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http } from 'msw'
import { describe, expect, it } from 'vitest'
import { ROLES } from '@/shared/auth'
import { apiError } from '@/test/fakeApi'
import { renderApp, signInAs } from '@/test/renderApp'
import { server } from '@/test/server'
import { dialog, dialogToClose, press, pressInDialog } from '@/test/ui'
import { bill, createBillApi, receives } from './fakeBillApi'

function open(path, { roleCode = ROLES.BILL_PREPARER, ...options } = {}) {
  const api = createBillApi(options)
  server.use(...api.handlers)
  signInAs(roleCode)
  const app = renderApp(path)

  return { api, ...app, user: userEvent.setup() }
}

const verify = (path, options) => open(path, { roleCode: ROLES.ACCOUNTANT_EXECUTIVE, ...options })
const heading = () => screen.getByRole('heading', { level: 1 })
const tick = (mrr) => screen.findByRole('checkbox', { name: `Select MRR ${mrr}` })
const total = () => screen.getByRole('status', { name: 'Total' })
const progress = () => screen.getByRole('list', { name: 'Bill progress' })
const currentStep = () => within(progress()).getByRole('listitem', { current: 'step' })

async function chooseSupplier(user, name = 'Textile Traders') {
  await screen.findByRole('option', { name })
  await user.selectOptions(screen.getByRole('combobox', { name: /^Supplier/ }), name)
}

describe('supplier bill list', () => {
  const bills = [
    bill(),
    bill({ supplierBillId: 6, supplierBillNo: '00000006', status: 'Accepted', voucherPostNo: '0000000041' }),
  ]

  it('lists bills and narrows them by status', async () => {
    const { api, router, user } = open('/supplier-bills', { bills })

    expect(await screen.findByRole('link', { name: 'Edit bill 00000007' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'View bill 00000006' })).toBeInTheDocument()

    await press(user, 'Accepted')

    await waitFor(() => expect(screen.queryByRole('link', { name: 'Edit bill 00000007' })).not.toBeInTheDocument())
    expect(router.state.location.search).toBe('?status=Accepted')
    expect(api.searches.at(-1).status).toBe('Accepted')
    expect(screen.getByRole('button', { name: 'Accepted' })).toHaveAttribute('aria-pressed', 'true')
  })

  it('shows a failed search with a retry', async () => {
    server.use(
      http.get('/api/accounting/supplier-bills/search-supplier-bills', () => apiError(400, 'Bad search.')),
      http.get('/api/accounting/suppliers/get-suppliers', () => apiError(400, 'Bad search.')),
    )
    signInAs(ROLES.BILL_PREPARER)
    renderApp('/supplier-bills')

    expect(await screen.findByText('Bad search.')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Try again' })).toBeInTheDocument()
  })

  it('keeps other roles out of a bill', async () => {
    open('/supplier-bills/7', { roleCode: ROLES.VOUCHER_CLERK })

    expect(await screen.findByRole('heading', { name: /permission|access/i })).toBeInTheDocument()
  })
})

describe('preparing a bill', () => {
  it('asks for a supplier and receipts before saving', async () => {
    const { api, user } = open('/supplier-bills/new', { bills: [] })

    await screen.findByText('Choose a supplier first')
    await press(user, 'Save draft')
    expect(await screen.findByText('Supplier is required.')).toBeInTheDocument()

    await chooseSupplier(user)
    await tick('00000011')
    await press(user, 'Save draft')

    expect(await screen.findByText('Select at least one MRR.')).toBeInTheDocument()
    expect(api.actions()).toEqual([])
  })

  it('totals the ticked receipts and saves a new draft', async () => {
    const { api, router, user } = open('/supplier-bills/new', { bills: [] })

    await chooseSupplier(user)
    await user.click(await tick('00000011'))
    await user.click(await tick('00000012'))
    expect(total()).toHaveTextContent('350.375')

    await user.type(screen.getByLabelText('Remarks'), ' December ')
    await press(user, 'Save draft')

    await waitFor(() => expect(router.state.location.pathname).toBe('/supplier-bills/8'))
    expect(await screen.findByText('Bill saved as draft.')).toBeInTheDocument()
    expect(api.body('save')).toMatchObject({
      supplierBillId: null,
      supplierId: 3,
      remarks: 'December',
      materialReceiveIds: [11, 12],
    })
    expect(await tick('00000012')).toBeChecked()
    expect(api.actions()).toEqual(['save'])
  })

  it('keeps ticks that a filter hides', async () => {
    const { user } = open('/supplier-bills/new', { bills: [] })

    await chooseSupplier(user)
    await user.click(await tick('00000012'))
    await user.type(screen.getByLabelText('Find'), 'PO-13')

    expect(screen.queryByRole('checkbox', { name: 'Select MRR 00000012' })).not.toBeInTheDocument()
    expect(screen.getByText(/1 selected receipt is hidden/)).toBeInTheDocument()
    expect(total()).toHaveTextContent('250.250')

    await press(user, 'Show selected')
    expect(await tick('00000012')).toBeChecked()
  })

  it('submits after a confirmation and returns to the list', async () => {
    const { api, router, user } = open('/supplier-bills/7')

    expect(await tick('00000011')).toBeChecked()
    await press(user, 'Submit')
    expect(dialog()).toHaveTextContent('Submit this bill for verification?')
    await pressInDialog(user, 'Submit bill')

    await waitFor(() => expect(router.state.location.pathname).toBe('/supplier-bills'))
    expect(api.actions()).toEqual(['save', 'submit'])
    expect(api.bill(7).status).toBe('Submitted')
  })

  it('keeps the saved draft when the submit fails', async () => {
    const { router, user } = open('/supplier-bills/new', { bills: [] })
    server.use(
      http.post('/api/accounting/supplier-bills/supplier-bill-submit/:id', () => apiError(500, 'Cannot submit now.')),
    )

    await chooseSupplier(user)
    await user.click(await tick('00000011'))
    await press(user, 'Submit')
    await pressInDialog(user, 'Submit bill')

    expect(await screen.findByText('Cannot submit now.')).toBeInTheDocument()
    expect(router.state.location.pathname).toBe('/supplier-bills/8')
  })

  it('warns before unsaved changes are left', async () => {
    const { router, user } = open('/supplier-bills/7')

    await user.click(await tick('00000012'))
    await user.click(screen.getByRole('link', { name: 'Close' }))

    expect(dialog()).toHaveTextContent('Leave without saving?')
    await pressInDialog(user, 'Cancel')
    await dialogToClose()
    expect(router.state.location.pathname).toBe('/supplier-bills/7')

    await user.click(screen.getByRole('link', { name: 'Close' }))
    await pressInDialog(user, 'Leave')
    await waitFor(() => expect(router.state.location.pathname).toBe('/supplier-bills'))
  })

  it('leaves without a warning once the changes are saved', async () => {
    const { router, user } = open('/supplier-bills/7')

    await user.click(await tick('00000012'))
    await press(user, 'Save draft')
    await screen.findByText('Bill saved as draft.')
    await waitFor(() => expect(screen.getByRole('link', { name: 'Close' })).toBeInTheDocument())
    await user.click(screen.getByRole('link', { name: 'Close' }))

    await waitFor(() => expect(router.state.location.pathname).toBe('/supplier-bills'))
  })

  it('tells why a bill was returned', async () => {
    open('/supplier-bills/7', { bills: [bill({ status: 'Returned', rejectionReason: 'Wrong receipt.' })] })

    expect(await screen.findByText('Wrong receipt.')).toBeInTheDocument()
    expect(currentStep()).toHaveTextContent('Returned')
  })

  it('warns when a receipt changed after the bill was saved', async () => {
    open('/supplier-bills/7', { bills: [bill({ totalAmount: 90 })] })

    expect(await screen.findByText(/changed after it was saved \(90\.000 then\)/)).toBeInTheDocument()
  })

  it('shows a submitted bill without anything to change', async () => {
    open('/supplier-bills/7', { bills: [bill({ status: 'Submitted', submittedDate: '2026-12-31T20:30:00' })] })

    expect(await screen.findByRole('table', { name: 'Linked receipts' })).toHaveTextContent(receives[0].mrrNo)
    // Stamped in UTC, shown in the reader's time (the tests run at UTC+6).
    expect(screen.getByText('2027-01-01 02:30')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Save draft' })).not.toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Accept' })).not.toBeInTheDocument()
  })

  it('says when a bill does not exist', async () => {
    open('/supplier-bills/99')

    expect(await screen.findByText('Supplier bill not found.')).toBeInTheDocument()
  })
})

describe('verifying a bill', () => {
  const submitted = () => [bill({ status: 'Submitted', submittedDate: '2026-12-31T08:00:00' })]

  it('lists only submitted bills', async () => {
    const { api, user } = verify('/bill-verification', {
      bills: [...submitted(), bill({ supplierBillId: 6, supplierBillNo: '00000006' })],
    })

    const review = await screen.findByRole('link', { name: 'Review bill 00000007' })
    expect(api.searches[0].status).toBe('Submitted')
    expect(screen.queryByRole('link', { name: 'Review bill 00000006' })).not.toBeInTheDocument()

    await user.click(review)
    expect(await screen.findByRole('table', { name: 'Proposed journal' })).toHaveTextContent('Supplier payable')
    expect(screen.getByText('Balanced')).toBeInTheDocument()
    expect(heading()).toHaveTextContent('Supplier bill 00000007')
  })

  it('accepts a bill and shows the new voucher', async () => {
    const { api, user } = verify('/bill-verification/7', { bills: submitted() })

    await screen.findByRole('button', { name: 'Accept' })
    await press(user, 'Accept')
    expect(dialog()).toHaveTextContent('Accept and create BV voucher for senior approval?')
    await pressInDialog(user, 'Accept bill')

    expect(await screen.findByText(/BV ref 0000000042 created/)).toBeInTheDocument()
    expect(await screen.findByText(/BV ref 0000000042 is waiting for senior approval/)).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Accept' })).not.toBeInTheDocument()
    expect(currentStep()).toHaveTextContent('Accepted')
    expect(api.actions()).toEqual(['accept'])
  })

  it('rejects only with a reason', async () => {
    const { api, user } = verify('/bill-verification/7', { bills: submitted() })

    await screen.findByRole('button', { name: 'Reject' })
    await press(user, 'Reject')
    await pressInDialog(user, 'Reject bill')
    expect(await screen.findByText('Reason is required for rejection.')).toBeInTheDocument()
    expect(api.actions()).toEqual([])

    await user.type(within(dialog()).getByLabelText(/Rejection reason/), 'Duplicate invoice')
    await pressInDialog(user, 'Reject bill')

    await dialogToClose()
    expect(api.body('reject')).toEqual({ reason: 'Duplicate invoice' })
    expect(currentStep()).toHaveTextContent('Rejected')
  })

  it('returns a bill without a comment', async () => {
    const { api, user } = verify('/bill-verification/7', { bills: submitted() })

    await screen.findByRole('button', { name: 'Return' })
    await press(user, 'Return')
    await pressInDialog(user, 'Return bill')

    expect(await screen.findByText('Supplier bill returned for correction.')).toBeInTheDocument()
    expect(api.body('return')).toEqual({ reason: null })
  })

  it('shows why the server refused an action', async () => {
    const { user } = verify('/bill-verification/7', { bills: submitted() })
    server.use(
      http.post('/api/accounting/supplier-bills/accept-supplier-bill/:id', () =>
        apiError(500, 'Supplier payable GL account is not configured.'),
      ),
    )

    await screen.findByRole('button', { name: 'Accept' })
    await press(user, 'Accept')
    await pressInDialog(user, 'Accept bill')

    expect(await within(dialog()).findByText('Supplier payable GL account is not configured.')).toBeInTheDocument()
  })

  it('keeps a bill preparer out', async () => {
    open('/bill-verification/7')

    expect(await screen.findByRole('heading', { name: /permission|access/i })).toBeInTheDocument()
  })
})
