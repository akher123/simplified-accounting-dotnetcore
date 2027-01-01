import { useState } from 'react'
import { QueryClientProvider } from '@tanstack/react-query'
import { connectHttpClient } from '@/shared/auth'
import ToastProvider from '@/shared/components/toast/ToastProvider'
import { createQueryClient } from './queryClient'
import SessionWatcher from './SessionWatcher'

export default function AppProviders({ children }) {
  const [queryClient] = useState(() => {
    // Here rather than in an effect, so it is in place before any child makes a request.
    connectHttpClient()
    return createQueryClient()
  })

  return (
    <QueryClientProvider client={queryClient}>
      <SessionWatcher />
      <ToastProvider>{children}</ToastProvider>
    </QueryClientProvider>
  )
}
