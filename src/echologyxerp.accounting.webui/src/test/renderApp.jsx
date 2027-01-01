import { render } from '@testing-library/react'
import { createMemoryRouter } from 'react-router'
import { RouterProvider } from 'react-router/dom'
import AppProviders from '@/app/providers/AppProviders'
import { routes } from '@/app/router/routes'
import { sessionStore } from '@/shared/auth'

export const testUser = (roleCode) => ({
  userId: 1,
  companyId: 1,
  userName: 'tester',
  displayName: 'Test User',
  roleCode,
  roleName: `Role ${roleCode}`,
})

export function signInAs(roleCode, expiresInMinutes = 60) {
  sessionStore.start({ accessToken: 'test-token', expiresInMinutes, user: testUser(roleCode) })
}

/** Renders the whole application at `path`, with an in-memory address bar. */
export function renderApp(path = '/') {
  const router = createMemoryRouter(routes, { initialEntries: [path] })

  return {
    router,
    ...render(
      <AppProviders>
        <RouterProvider router={router} />
      </AppProviders>,
    ),
  }
}
