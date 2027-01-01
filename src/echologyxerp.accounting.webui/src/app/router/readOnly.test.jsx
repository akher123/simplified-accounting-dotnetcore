// Screens that everyone may open but only some roles may change.
import { screen } from '@testing-library/react'
import { http } from 'msw'
import { describe, expect, it } from 'vitest'
import { ROLES } from '@/shared/auth'
import { ok } from '@/test/fakeApi'
import { renderApp, signInAs } from '@/test/renderApp'
import { server } from '@/test/server'

const API = '*/api/accounting'

// path, list URL, one row, the control that adds, the control that changes the row, who may use them.
const screens = [
  [
    '/companies',
    'companies/get-companies',
    { companyId: 1, companyCode: '001', companyName: 'Acme', prefix: '', address: '' },
    ['button', 'Add company'],
    ['button', 'Edit 001'],
    ROLES.SYSTEM_ADMIN,
  ],
  [
    '/suppliers',
    'suppliers/get-suppliers',
    { supplierID: 1, supplierName: 'Textile Traders', isActive: true },
    ['button', 'Add supplier'],
    ['button', 'Edit Textile Traders'],
    ROLES.SYSTEM_ADMIN,
  ],
  [
    '/voucher-types',
    'voucher-types/get-voucher-types',
    { voucherTypeId: 1, typeCode: 'CP', typeName: 'Cash Payment' },
    ['button', 'Add voucher type'],
    ['button', 'Edit CP'],
    ROLES.SYSTEM_ADMIN,
  ],
  [
    '/currencies',
    'currencies/get-currencies',
    { currencyId: 1, currencyCode: 'BDT', currencyName: 'Taka', exchangeRate: 1 },
    ['button', 'Add currency'],
    ['button', 'Edit BDT'],
    ROLES.SYSTEM_ADMIN,
  ],
  [
    '/payment-modes',
    'payment-modes/get-payment-modes',
    { paymentModeId: 1, modeCode: 'CASH', modeName: 'Cash' },
    ['button', 'Add payment mode'],
    ['button', 'Edit CASH'],
    ROLES.SYSTEM_ADMIN,
  ],
  [
    '/material-receives',
    'material-receives/search-material-receives',
    { materialReceiveId: 1, mrrNo: '00000001', receiveDate: '2027-01-01T00:00:00', lineTotal: 25 },
    ['link', 'New MRR'],
    ['link', 'Open MRR 00000001'],
    ROLES.BILL_PREPARER,
  ],
]

async function open(path, url, row, roleCode) {
  server.use(http.get(`${API}/${url}`, () => ok([row], 1)))
  signInAs(roleCode)
  renderApp(path)
  await screen.findByRole('table')
}

describe.each(screens)('%s', (path, url, row, [addRole, add], [editRole, edit], editorRole) => {
  it(`can be changed by ${editorRole}`, async () => {
    await open(path, url, row, editorRole)

    expect(screen.getByRole(addRole, { name: add })).toBeInTheDocument()
    expect(screen.getByRole(editRole, { name: edit })).toBeInTheDocument()
  })

  it('is read-only for other roles', async () => {
    await open(path, url, row, ROLES.ACCOUNT_MANAGER)

    expect(screen.queryByRole(addRole, { name: add })).not.toBeInTheDocument()
    expect(screen.queryByRole(editRole, { name: edit })).not.toBeInTheDocument()
    expect(screen.queryByRole('columnheader', { name: 'Actions' })).not.toBeInTheDocument()
  })
})

describe('the material receive editor', () => {
  it.each(['/material-receives/new', '/material-receives/1'])('cannot be reached at %s by other roles', (path) => {
    signInAs(ROLES.ACCOUNT_MANAGER)
    renderApp(path)

    expect(screen.getByRole('heading', { level: 1, name: 'Access denied' })).toBeInTheDocument()
  })
})
