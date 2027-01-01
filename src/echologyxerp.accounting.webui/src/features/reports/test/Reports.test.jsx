import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { ROLES } from '@/shared/auth'
import { printPdf } from '@/shared/lib/printPdf'
import { saveFile } from '@/shared/lib/saveFile'
import { apiError, ok } from '@/test/fakeApi'
import { renderApp, signInAs } from '@/test/renderApp'
import { server } from '@/test/server'

vi.mock('@/shared/lib/saveFile', () => ({ saveFile: vi.fn() }))
vi.mock('@/shared/lib/printPdf', () => ({ printPdf: vi.fn() }))

const API = '/api/accounting'

const accounts = [
  { accountId: 11, accountMainId: 5, accountCode: '02060001', accountName: 'Cash AC' },
  { accountId: 16, accountMainId: 16, accountCode: '04020002', accountName: 'Echotex Knitting' },
]

/** A report endpoint that records what was asked for. */
function report(path, respond) {
  const asked = []
  const handler = http.get(`${API}/reports/${path}`, ({ request }) => {
    const params = Object.fromEntries(new URL(request.url).searchParams)
    asked.push(params)
    if (respond) return respond(params)

    const extension = params.format === 'excel' ? 'xlsx' : 'pdf'
    return new HttpResponse('file', {
      headers: { 'Content-Disposition': `attachment; filename=Report.${extension}` },
    })
  })

  return { asked, handler }
}

function open(path, ...handlers) {
  server.use(...handlers)
  // Any signed-in user may read reports.
  signInAs(ROLES.VOUCHER_CLERK)
  const view = renderApp(path)
  return { user: userEvent.setup(), ...view }
}

const preview = () => screen.findByRole('button', { name: 'Export PDF' })

describe('Reports', () => {
  beforeEach(() => {
    vi.mocked(saveFile).mockClear()
    vi.mocked(printPdf).mockClear()
    vi.useFakeTimers({ toFake: ['Date'], now: new Date(2027, 0, 15, 10) })
  })

  it('previews the current month and exports the same report', async () => {
    const trial = report('get-trial-balance-report')
    const { user, router } = open('/reports/trial-balance', trial.handler)

    expect(await screen.findByText('Choose the filters and press Preview.')).toBeInTheDocument()
    expect(screen.getByLabelText('From date', { exact: false })).toHaveValue('2027-01-01')
    expect(screen.getByLabelText('To date', { exact: false })).toHaveValue('2027-01-15')
    expect(trial.asked).toHaveLength(0)

    await user.click(screen.getByRole('button', { name: 'Preview' }))
    await preview()
    expect(await screen.findByTestId('pdf-preview')).toHaveTextContent('Preview of Report.pdf')
    expect(trial.asked).toEqual([{ fromDate: '2027-01-01', toDate: '2027-01-15', format: 'pdf' }])
    expect(router.state.location.search).toBe('?fromDate=2027-01-01&toDate=2027-01-15')

    // The PDF export and the print use the file on screen; only Excel asks the server again.
    await user.click(screen.getByRole('button', { name: 'Export PDF' }))
    await user.click(screen.getByRole('button', { name: 'Print' }))
    expect(saveFile).toHaveBeenLastCalledWith(expect.anything(), 'Report.pdf')
    expect(printPdf).toHaveBeenCalledOnce()
    expect(trial.asked).toHaveLength(1)

    await user.click(screen.getByRole('button', { name: 'Export Excel' }))
    await expect.poll(() => vi.mocked(saveFile).mock.lastCall[1]).toBe('Report.xlsx')
    expect(trial.asked.at(-1)).toMatchObject({ format: 'excel', fromDate: '2027-01-01' })
  })

  it('reads the report again on Preview and says when the filters no longer match it', async () => {
    const trial = report('get-trial-balance-report')
    const { user } = open('/reports/trial-balance?fromDate=2026-01-01&toDate=2026-12-31', trial.handler)
    await preview()

    await user.click(screen.getByRole('button', { name: 'Preview' }))
    await expect.poll(() => trial.asked).toHaveLength(2)

    const to = screen.getByLabelText('To date', { exact: false })
    await user.clear(to)
    await user.type(to, '2026-06-30')
    expect(screen.getByText(/filters have changed/)).toBeInTheDocument()
    expect(trial.asked).toHaveLength(2)
  })

  it('does not ask for a period that ends before it starts', async () => {
    const register = report('get-payment-register')
    const { user } = open('/reports/payment-register', register.handler)

    const to = await screen.findByLabelText('To date', { exact: false })
    await user.clear(to)
    await user.type(to, '2026-01-01')
    await user.click(screen.getByRole('button', { name: 'Preview' }))

    expect(await screen.findByText('The to date cannot be before the from date.')).toBeInTheDocument()
    expect(register.asked).toHaveLength(0)
  })

  it('shows the API message when there is nothing to report', async () => {
    const register = report('get-payment-register', () => apiError(404, 'No report data for the selected filters.'))
    const { user } = open('/reports/payment-register', register.handler)

    await user.click(await screen.findByRole('button', { name: 'Preview' }))

    expect(await screen.findByText('No report data for the selected filters.')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: 'Export PDF' })).not.toBeInTheDocument()
    expect(register.asked).toHaveLength(1)
  })

  it('offers only payable heads for the supplier ledger and requires one', async () => {
    const ledger = report('get-supplier-ledger-report')
    const { user } = open(
      '/reports/supplier-ledger',
      http.get(`${API}/chart-of-accounts/gl-accounts`, () => ok(accounts)),
      ledger.handler,
    )

    const select = await screen.findByRole('combobox', { name: /Payable account/ })
    await screen.findByRole('option', { name: '04020002 to Echotex Knitting' })
    expect(within(select).queryByRole('option', { name: /Cash AC/ })).not.toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Preview' }))
    expect(await screen.findByText('Select a payable account from the list.')).toBeInTheDocument()
    expect(ledger.asked).toHaveLength(0)

    await user.selectOptions(select, '16')
    await user.click(screen.getByRole('button', { name: 'Preview' }))
    await preview()
    expect(ledger.asked[0]).toMatchObject({ accountId: '16', fromDate: '2027-01-01', toDate: '2027-01-15' })
  })

  it('shows a rule of the server and can try again', async () => {
    let fail = true
    const ledger = report('get-general-ledger-report', () =>
      fail ? apiError(400, 'Account not found for this company.') : new HttpResponse('file'),
    )
    const { user } = open(
      '/reports/general-ledger?accountId=11&fromDate=2026-01-01&toDate=2026-12-31',
      http.get(`${API}/chart-of-accounts/gl-accounts`, () => ok(accounts)),
      ledger.handler,
    )

    expect(await screen.findByText('Account not found for this company.')).toBeInTheDocument()
    // The filters in the address are put back into the form.
    await expect.poll(() => screen.getByRole('combobox', { name: /Account head/ }).value).toBe('11')

    fail = false
    await user.click(screen.getByRole('button', { name: 'Try again' }))
    await preview()
  })

  it('leaves the supplier out of AP aging for all suppliers', async () => {
    const aging = report('account-payable-aging-report')
    const { user } = open(
      '/reports/ap-aging',
      http.get(`${API}/suppliers/get-suppliers`, () => ok([{ supplierID: 7, supplierName: 'Aphelion Tex' }])),
      aging.handler,
    )

    await screen.findByRole('option', { name: 'Aphelion Tex' })
    await user.click(screen.getByRole('button', { name: 'Preview' }))
    await preview()
    expect(aging.asked[0]).toEqual({ asOfDate: '2027-01-15', format: 'pdf' })

    await user.selectOptions(screen.getByRole('combobox', { name: 'Supplier' }), '7')
    await user.click(screen.getByRole('button', { name: 'Preview' }))
    await expect.poll(() => aging.asked.at(-1)).toEqual({ asOfDate: '2027-01-15', supplierId: '7', format: 'pdf' })
  })
})
