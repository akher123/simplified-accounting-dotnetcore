import '@testing-library/jest-dom/vitest'
import { cleanup } from '@testing-library/react'
import { afterAll, afterEach, beforeAll, vi } from 'vitest'
import { configureHttpClient } from '@/shared/api'
import { sessionStore } from '@/shared/auth'
import { server } from './server'

beforeAll(() => server.listen({ onUnhandledFrame: 'error' }))

afterEach(() => {
  vi.useRealTimers()
  cleanup()
  server.resetHandlers()
  configureHttpClient()
  sessionStore.reset()
  sessionStorage.clear()
  localStorage.clear()
})

afterAll(() => server.close())
