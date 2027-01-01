import '@testing-library/jest-dom/vitest'
import { cleanup, configure } from '@testing-library/react'
import { afterAll, afterEach, beforeAll, vi } from 'vitest'
import { configureHttpClient } from '@/shared/api'
import { sessionStore } from '@/shared/auth'
import { server } from './server'

// findBy/waitFor give up after 1 s by default, too short for a whole screen when all files run at once.
configure({ asyncUtilTimeout: 5000 })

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
