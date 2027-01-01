import '@testing-library/jest-dom/vitest'
import { cleanup, configure } from '@testing-library/react'
import { createElement } from 'react'
import { afterAll, afterEach, beforeAll, vi } from 'vitest'
import { configureHttpClient } from '@/shared/api'
import { sessionStore } from '@/shared/auth'
import { server } from './server'

// PDF.js needs a real browser (canvas and a worker), so a preview is only named here.
vi.mock('@/shared/components/report/PdfViewer', () => ({
  default: ({ label }) => createElement('div', { 'data-testid': 'pdf-preview' }, label),
}))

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
