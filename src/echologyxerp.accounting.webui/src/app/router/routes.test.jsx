import { act, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { http, HttpResponse } from 'msw'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { httpClient } from '@/shared/api'
import { ROLES, sessionStore } from '@/shared/auth'
import { renderApp, signInAs, testUser } from '@/test/renderApp'
import { server } from '@/test/server'
import { navigationItems } from '../config/navigation'

const loginHeading = () => screen.findByRole('heading', { name: 'Sign in' })
const sidebar = () => screen.getByRole('navigation', { name: 'Sidebar' })

const respondToLogin = (roleCode = ROLES.SYSTEM_ADMIN) =>
  server.use(
    http.post('*/api/accounting/auth/login', () =>
      HttpResponse.json({
        result: { accessToken: 'jwt', expiresInMinutes: 480, user: testUser(roleCode) },
        isError: false,
      }),
    ),
  )

async function submitLogin(userName = 'admin', password = 'secret') {
  const user = userEvent.setup()
  await user.type(screen.getByLabelText('User name'), userName)
  await user.type(screen.getByLabelText('Password'), password)
  await user.click(screen.getByRole('button', { name: 'Sign in' }))
}

// Some tests pass through feature pages, which load their lists.
const listUrls = [
  'currencies/get-currencies',
  'users/get-users',
  'users/get-roles',
  'companies/get-companies',
  'cost-centers/get-cost-centers',
  'cost-center-groups/get-cost-center-groups',
]

beforeEach(() => {
  server.use(...listUrls.map((url) => http.get(`*/api/accounting/${url}`, () => HttpResponse.json({ result: [] }))))
})

describe('signing in', () => {
  it('sends a visitor to the login page', async () => {
    renderApp('/currencies')

    expect(await loginHeading()).toBeInTheDocument()
  })

  it('requires both fields before calling the API', async () => {
    renderApp('/login')

    await userEvent.click(screen.getByRole('button', { name: 'Sign in' }))

    expect(await screen.findByText('User name is required.')).toBeInTheDocument()
    expect(screen.getByText('Password is required.')).toBeInTheDocument()
  })

  it('shows the API message when the login is rejected', async () => {
    server.use(
      http.post('*/api/accounting/auth/login', () =>
        HttpResponse.json({ errorMessage: 'Invalid user name or password.', isError: true }, { status: 401 }),
      ),
    )
    renderApp('/login')

    await submitLogin()

    expect(await screen.findByRole('alert')).toHaveTextContent('Invalid user name or password.')
    expect(sessionStore.getSnapshot().session).toBeNull()
  })

  it('returns to the page that was asked for', async () => {
    respondToLogin()
    const { router } = renderApp('/currencies')

    await submitLogin()

    expect(await screen.findByRole('heading', { name: 'Currencies' })).toBeInTheDocument()
    expect(router.state.location.pathname).toBe('/currencies')
    expect(document.title).toBe('Currencies - EchoLogyx ERP')
  })

  it('skips the login page when already signed in', async () => {
    signInAs(ROLES.VOUCHER_CLERK)
    const { router } = renderApp('/login')

    expect(await screen.findByRole('heading', { name: 'Dashboard' })).toBeInTheDocument()
    expect(router.state.location.pathname).toBe('/')
  })
})

describe('access by role', () => {
  const restricted = navigationItems.filter((item) => item.permission)
  const allowed = {
    [ROLES.SYSTEM_ADMIN]: ['supplier-bills', 'bill-verification', 'voucher-approval', 'users', 'cost-centers'],
    [ROLES.BILL_PREPARER]: ['supplier-bills'],
    [ROLES.ACCOUNTANT_EXECUTIVE]: ['bill-verification'],
    [ROLES.VOUCHER_CLERK]: [],
    [ROLES.ACCOUNTANT_SENIOR]: ['voucher-approval'],
    [ROLES.ACCOUNT_MANAGER]: [],
  }

  it.each(Object.keys(allowed))('blocks direct URLs that %s may not open', async (roleCode) => {
    signInAs(roleCode)
    const { router } = renderApp('/')

    for (const item of restricted) {
      await act(() => router.navigate(item.path))

      const expected = allowed[roleCode].includes(item.id) ? item.label : 'Access denied'
      expect(screen.getByRole('heading', { level: 1, name: expected })).toBeInTheDocument()
    }
  })

  it('builds the sidebar and the tiles from the same permissions', () => {
    signInAs(ROLES.ACCOUNTANT_SENIOR)
    renderApp('/')

    const content = within(screen.getByRole('main'))
    expect(within(sidebar()).getByText('Voucher approval')).toBeInTheDocument()
    expect(content.getByRole('link', { name: /Voucher approval/ })).toBeInTheDocument()
    expect(within(sidebar()).queryByText('Users')).not.toBeInTheDocument()
    expect(content.queryByRole('link', { name: /Users/ })).not.toBeInTheDocument()
  })

  it('shows a not-found page for an unknown address', () => {
    signInAs(ROLES.SYSTEM_ADMIN)
    renderApp('/nowhere')

    expect(screen.getByRole('heading', { name: 'Page not found' })).toBeInTheDocument()
  })
})

describe('layout', () => {
  it('opens the menu group of the current page and marks the link', () => {
    signInAs(ROLES.SYSTEM_ADMIN)
    renderApp('/reports/trial-balance')

    expect(within(sidebar()).getByRole('button', { name: 'Reports' })).toHaveAttribute('aria-expanded', 'true')
    expect(within(sidebar()).getByRole('link', { name: 'Trial balance' })).toHaveAttribute('aria-current', 'page')
  })

  it('remembers which groups were opened', async () => {
    signInAs(ROLES.SYSTEM_ADMIN)
    renderApp('/')

    await userEvent.click(within(sidebar()).getByRole('button', { name: 'Operations' }))

    expect(JSON.parse(localStorage.getItem('erp-nav-groups'))).toEqual({ operations: true })
  })

  it('takes a collapsed sidebar out of the tab order', async () => {
    signInAs(ROLES.SYSTEM_ADMIN)
    renderApp('/')

    await userEvent.click(screen.getByRole('button', { name: 'Toggle navigation menu' }))

    expect(screen.getByRole('complementary', { name: 'Main navigation' })).toHaveAttribute('inert')
    expect(localStorage.getItem('erp-sidebar-collapsed')).toBe('true')
  })

  it('closes the mobile drawer after choosing a page', async () => {
    // jsdom is desktop sized by default, so pretend to be a narrow screen.
    vi.spyOn(window, 'matchMedia').mockImplementation((media) => ({
      media,
      matches: false,
      addEventListener() {},
      removeEventListener() {},
      addListener() {},
      removeListener() {},
    }))
    signInAs(ROLES.SYSTEM_ADMIN)
    renderApp('/')

    await userEvent.click(screen.getByRole('button', { name: 'Open navigation menu' }))
    const drawer = await screen.findByRole('dialog')
    await userEvent.click(within(drawer).getByRole('link', { name: 'Currencies' }))

    expect(screen.getByRole('heading', { name: 'Currencies' })).toBeInTheDocument()
    await vi.waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument())
  })
})

describe('ending a session', () => {
  it('signs out from the user menu and forgets the page', async () => {
    respondToLogin()
    signInAs(ROLES.SYSTEM_ADMIN)
    const { router } = renderApp('/users')

    await userEvent.click(screen.getByRole('button', { name: 'Account menu' }))
    await userEvent.click(await screen.findByRole('button', { name: 'Sign out' }))

    expect(await screen.findByText('You have signed out.')).toBeInTheDocument()
    await submitLogin()
    await vi.waitFor(() => expect(router.state.location.pathname).toBe('/'))
  })

  it('signs out when the token expires', () => {
    vi.useFakeTimers()
    signInAs(ROLES.SYSTEM_ADMIN, 1)
    renderApp('/')

    act(() => vi.advanceTimersByTime(60_001))

    expect(screen.getByText('Your session has expired. Please sign in again.')).toBeInTheDocument()
  })

  it('signs out when the API rejects the token', async () => {
    server.use(http.get('*/api/accounting/anything', () => new HttpResponse(null, { status: 401 })))
    signInAs(ROLES.SYSTEM_ADMIN)
    renderApp('/')

    await act(() => httpClient.get('/anything').catch(() => {}))

    expect(await screen.findByText('Your session has expired. Please sign in again.')).toBeInTheDocument()
  })
})
