import { screen, within } from '@testing-library/react'
import { http } from 'msw'
import { describe, expect, it } from 'vitest'
import { createCrudApi, ok } from '@/test/fakeApi'
import { dialog, dialogToClose, field, fill, openPage, press, pressInDialog, rowOf } from '@/test/ui'

const API = '*/api/accounting/users'

const users = [
  {
    userId: 2,
    userName: 'clerk',
    displayName: 'Voucher Clerk',
    email: null,
    companyId: 1,
    companyName: 'EchoLogyx',
    roleId: 4,
    roleName: 'Clerk',
    isActive: false,
  },
]

async function open() {
  const api = createCrudApi({
    base: API,
    paths: { list: 'get-users', create: 'create-user', update: 'update-user' },
    idKey: 'userId',
    initial: users,
  })
  const user = await openPage('/users', [
    ...api.handlers,
    http.get(`${API}/get-roles`, () => ok([{ roleId: 4, roleName: 'Clerk' }])),
    http.get('*/api/accounting/companies/get-companies', () => ok([{ companyId: 1, companyName: 'EchoLogyx' }], 1)),
  ])
  // The buttons wait for the drop-down lists.
  await expect.poll(() => screen.getByRole('button', { name: 'Add user' }).disabled).toBe(false)

  return { ...api, user }
}

describe('users', () => {
  it('lists inactive users and offers no delete', async () => {
    await open()

    expect(within(rowOf('clerk')).getByText('No')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /Delete/ })).not.toBeInTheDocument()
  })

  it('requires the fields of a new user', async () => {
    const { user, received } = await open()

    await press(user, 'Add user')
    await pressInDialog(user, 'Save user')

    for (const message of [
      'User name is required.',
      'Display name is required.',
      'Company is required.',
      'Role is required.',
      'Password is required.',
    ]) {
      expect(await within(dialog()).findByText(message)).toBeInTheDocument()
    }
    expect(received).toEqual([])
  })

  it('creates a user', async () => {
    const { user, received } = await open()

    await press(user, 'Add user')
    await fill(user, 'User name', 'maker')
    await fill(user, 'Display name', 'Maker')
    await user.selectOptions(field('Company'), 'EchoLogyx')
    await user.selectOptions(field('Role'), 'Clerk')
    await fill(user, 'Password', 'secret12')
    await pressInDialog(user, 'Save user')

    await dialogToClose()
    expect(received).toEqual([
      {
        method: 'POST',
        body: {
          userName: 'maker',
          displayName: 'Maker',
          email: null,
          companyId: 1,
          roleId: 4,
          isActive: true,
          password: 'secret12',
        },
      },
    ])
  })

  it('edits without touching the password', async () => {
    const { user, received } = await open()

    await press(user, 'Edit clerk')
    expect(within(dialog()).queryByLabelText('Password', { exact: false, selector: '[type=password]' })).toBeNull()
    await user.click(field('Active'))
    await pressInDialog(user, 'Save user')

    await dialogToClose()
    expect(received).toMatchObject([
      { method: 'PUT', id: 2, body: { isActive: true, changePassword: false, password: null, email: null } },
    ])
  })

  it('checks a new password, even while another field is wrong', async () => {
    const { user, received } = await open()

    await press(user, 'Edit clerk')
    await fill(user, 'Display name', '')
    await user.click(field('Set new password'))
    await user.type(dialog().querySelector('[type=password]'), '123')
    await pressInDialog(user, 'Save user')

    expect(await within(dialog()).findByText('Use at least 8 characters.')).toBeInTheDocument()
    expect(within(dialog()).getByText('Display name is required.')).toBeInTheDocument()
    expect(received).toEqual([])

    await fill(user, 'Display name', 'Voucher Clerk')
    await user.type(dialog().querySelector('[type=password]'), '45678')
    await pressInDialog(user, 'Save user')

    await dialogToClose()
    expect(received).toMatchObject([{ body: { changePassword: true, password: '12345678' } }])
  })
})
