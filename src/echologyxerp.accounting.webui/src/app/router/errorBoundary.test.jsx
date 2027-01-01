import { screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { ROLES } from '@/shared/auth'
import { renderApp, signInAs } from '@/test/renderApp'

// One screen is made to fail while it is drawn.
vi.mock('@/features/currencies', () => ({
  CurrenciesPage: () => {
    throw new Error('broken screen')
  },
}))

describe('a screen that fails', () => {
  it('is replaced on its own, and the menu stays', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {})
    signInAs(ROLES.SYSTEM_ADMIN)
    renderApp('/currencies')

    expect(await screen.findByText('Something went wrong')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Reload' })).toBeInTheDocument()
    expect(screen.getByRole('complementary', { name: 'Main navigation' })).toBeInTheDocument()
  })
})
