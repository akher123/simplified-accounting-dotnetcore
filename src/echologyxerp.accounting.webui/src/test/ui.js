// Short cuts the screen tests share.
import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect } from 'vitest'
import { ROLES } from '@/shared/auth'
import { renderApp, signInAs } from './renderApp'
import { server } from './server'

export async function openPage(path, handlers, roleCode = ROLES.SYSTEM_ADMIN) {
  server.use(...handlers)
  signInAs(roleCode)
  renderApp(path)
  await screen.findByRole('table')

  return userEvent.setup()
}

export const rowOf = (cellName) => screen.getByRole('cell', { name: cellName }).closest('tr')
export const dialog = () => screen.getByRole('dialog')
export const field = (label) => within(dialog()).getByLabelText(label, { exact: false })
export const press = (user, name) => user.click(screen.getByRole('button', { name }))
export const pressInDialog = (user, name) => user.click(within(dialog()).getByRole('button', { name }))
export const dialogToClose = () => expect.poll(() => screen.queryByRole('dialog')).toBeNull()

export async function fill(user, label, value) {
  await user.clear(field(label))
  if (value) await user.type(field(label), value)
}
