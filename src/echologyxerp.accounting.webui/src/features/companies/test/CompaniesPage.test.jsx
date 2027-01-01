import { screen, within } from '@testing-library/react'
import { http } from 'msw'
import { describe, expect, it } from 'vitest'
import { createCrudApi, ok } from '@/test/fakeApi'
import { dialog, dialogToClose, field, fill, openPage, press, pressInDialog } from '@/test/ui'

const API = '*/api/accounting/companies'

const makeCompanies = (count) =>
  Array.from({ length: count }, (_, index) => {
    const code = String(index + 1).padStart(3, '0')
    return { companyId: index + 1, companyCode: code, companyName: `Company ${code}`, prefix: '', address: '' }
  })

async function open(count = 12) {
  const api = createCrudApi({
    base: API,
    paths: { list: 'get-companies', create: 'create-company', update: 'update-company', remove: 'delete-company' },
    idKey: 'companyId',
    initial: makeCompanies(count),
  })
  const queries = []
  // Pages and searches the way the API does.
  const list = http.get(`${API}/get-companies`, ({ request }) => {
    const params = new URL(request.url).searchParams
    queries.push(Object.fromEntries(params))
    const search = (params.get('searchText') ?? '').toLowerCase()
    const size = Number(params.get('pageSize'))
    const start = (Number(params.get('pageNumber')) - 1) * size
    const matches = api
      .rows()
      .filter((row) => `${row.companyCode} ${row.companyName}`.toLowerCase().includes(search))
    return ok(matches.slice(start, start + size), matches.length)
  })
  const user = await openPage('/companies', [list, ...api.handlers])

  return { ...api, queries, user }
}

const cell = (name) => screen.findByRole('cell', { name })

describe('companies', () => {
  it('asks the server for one page at a time', async () => {
    const { user, queries } = await open()
    expect(screen.getByText('1–10 of 12')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Previous' })).toBeDisabled()

    await press(user, 'Next')

    expect(await cell('Company 011')).toBeInTheDocument()
    expect(screen.getByText('11–12 of 12')).toBeInTheDocument()
    expect(queries).toEqual([
      { pageNumber: '1', pageSize: '10' },
      { pageNumber: '2', pageSize: '10' },
    ])
  })

  it('searches on the server from the first page, and clears', async () => {
    const { user, queries } = await open()
    await press(user, 'Next')
    await cell('Company 011')

    await user.type(screen.getByRole('textbox', { name: 'Search by code or name' }), ' 012 ')
    await press(user, 'Search')

    expect(await screen.findByText('1–1 of 1')).toBeInTheDocument()
    expect(queries.at(-1)).toEqual({ searchText: '012', pageNumber: '1', pageSize: '10' })

    await press(user, 'Clear')
    expect(await cell('Company 001')).toBeInTheDocument()
  })

  it('says when nothing matches', async () => {
    const { user } = await open()

    await user.type(screen.getByRole('textbox', { name: 'Search by code or name' }), 'zzz')
    await press(user, 'Search')

    expect(await screen.findByText('No companies match the search.')).toBeInTheDocument()
  })

  it('steps back when the last row of a page is deleted', async () => {
    const { user } = await open(11)
    await press(user, 'Next')
    await cell('Company 011')

    await press(user, 'Delete 011')
    await pressInDialog(user, 'Delete')

    expect(await cell('Company 001')).toBeInTheDocument()
    expect(screen.getByText('1–10 of 10')).toBeInTheDocument()
  })

  it('limits the code to three characters and adds the company', async () => {
    const { user, received } = await open(1)

    await press(user, 'Add company')
    await pressInDialog(user, 'Save company')
    expect(await within(dialog()).findByText('Company code is required.')).toBeInTheDocument()
    expect(field('Company code')).toHaveAttribute('maxlength', '3')

    await fill(user, 'Company code', '002')
    await fill(user, 'Company name', 'Second Ltd')
    await pressInDialog(user, 'Save company')

    await dialogToClose()
    expect(received).toEqual([
      {
        method: 'POST',
        body: { companyCode: '002', companyName: 'Second Ltd', prefix: '', description: '', address: '' },
      },
    ])
    expect(await cell('Second Ltd')).toBeInTheDocument()
  })

  it('edits by id', async () => {
    const { user, received } = await open(1)

    await press(user, 'Edit 001')
    await fill(user, 'Prefix', 'ONE')
    await pressInDialog(user, 'Save company')

    await dialogToClose()
    expect(received).toMatchObject([{ method: 'PUT', id: 1, body: { prefix: 'ONE' } }])
  })
})
