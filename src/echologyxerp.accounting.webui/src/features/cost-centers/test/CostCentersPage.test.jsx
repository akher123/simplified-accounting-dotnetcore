import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http } from 'msw'
import { describe, expect, it } from 'vitest'
import { apiError, createCrudApi } from '@/test/fakeApi'
import { server } from '@/test/server'
import { dialog, dialogToClose, field, fill, openPage, press, pressInDialog, rowOf } from '@/test/ui'

const CENTERS = '*/api/accounting/cost-centers'
const GROUPS = '*/api/accounting/cost-center-groups'

const groups = [{ costCenterGroupId: 4, groupName: 'Head Office', remarks: '' }]
const centers = [
  { costCenterId: 1, costCenterGroupId: 4, costCenterCode: '001', costCenterName: 'Admin', groupName: 'Head Office' },
]

async function open({ groupRows = groups } = {}) {
  const centerApi = createCrudApi({
    base: CENTERS,
    paths: {
      list: 'get-cost-centers',
      create: 'create-cost-center',
      update: 'update-cost-center',
      remove: 'delete-cost-center',
    },
    idKey: 'costCenterId',
    initial: centers,
  })
  const groupApi = createCrudApi({
    base: GROUPS,
    paths: {
      list: 'get-cost-center-groups',
      create: 'create-cost-center-group',
      update: 'update-cost-center-group',
      remove: 'delete-cost-center-group',
    },
    idKey: 'costCenterGroupId',
    initial: groupRows,
  })
  const user = await openPage('/cost-centers', [...centerApi.handlers, ...groupApi.handlers])

  return { centerApi, groupApi, user }
}

const openGroups = (user) => user.click(screen.getByRole('tab', { name: 'Groups' }))
const addButton = () => screen.getByRole('button', { name: 'Add cost center' })

describe('cost centers', () => {
  it('adds a center without sending a code', async () => {
    const { user, centerApi } = await open()
    await expect.poll(() => addButton().disabled).toBe(false)

    await press(user, 'Add cost center')
    await pressInDialog(user, 'Save cost center')
    expect(await within(dialog()).findByText('Cost center group is required.')).toBeInTheDocument()
    expect(within(dialog()).queryByLabelText('Code')).not.toBeInTheDocument()

    await user.selectOptions(field('Cost center group'), 'Head Office')
    await fill(user, 'Cost center name', 'Factory')
    await pressInDialog(user, 'Save cost center')

    await dialogToClose()
    expect(centerApi.received).toEqual([
      { method: 'POST', body: { costCenterGroupId: 4, costCenterName: 'Factory', remarks: '' } },
    ])
  })

  it('shows the code read-only when editing', async () => {
    const { user } = await open()
    await expect.poll(() => addButton().disabled).toBe(false)

    await press(user, 'Edit Admin')

    expect(field('Code')).toHaveValue('001')
    expect(field('Code')).toHaveAttribute('readonly')
    expect(field('Cost center group')).toHaveValue('4')
  })

  it('asks for a group first when there is none', async () => {
    await open({ groupRows: [] })

    expect(await screen.findByText(/Add a group first/)).toBeInTheDocument()
    expect(addButton()).toBeDisabled()
  })

  it('adds and edits groups on their own tab', async () => {
    const { user, groupApi } = await open()
    await openGroups(user)

    await press(user, 'Add group')
    await fill(user, 'Group name', 'Plant')
    await pressInDialog(user, 'Save group')
    await dialogToClose()

    await userEvent.click(await screen.findByRole('button', { name: 'Edit Plant' }))
    await fill(user, 'Remarks', 'Gazipur')
    await pressInDialog(user, 'Save group')
    await dialogToClose()

    expect(groupApi.received).toMatchObject([
      { method: 'POST', body: { groupName: 'Plant', remarks: '' } },
      { method: 'PUT', id: 5, body: { remarks: 'Gazipur' } },
    ])
    expect(within(rowOf('Plant')).getByText('Gazipur')).toBeInTheDocument()
  })

  it('says why a group cannot be deleted', async () => {
    const { user } = await open()
    const message = 'This group cannot be deleted because it still has cost centers.'
    server.use(http.delete(`${GROUPS}/delete-cost-center-group/:id`, () => apiError(409, message)))
    await openGroups(user)

    await userEvent.click(await screen.findByRole('button', { name: 'Delete Head Office' }))
    await pressInDialog(user, 'Delete')

    expect(await within(dialog()).findByRole('alert')).toHaveTextContent(message)
  })

  it('deletes a center', async () => {
    const { user, centerApi } = await open()

    await press(user, 'Delete Admin')
    await pressInDialog(user, 'Delete')

    await dialogToClose()
    expect(centerApi.received).toEqual([{ method: 'DELETE', id: 1 }])
    expect(await screen.findByText('No cost centers found.')).toBeInTheDocument()
  })
})
