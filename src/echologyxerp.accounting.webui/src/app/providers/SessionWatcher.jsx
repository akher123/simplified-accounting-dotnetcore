import { useEffect } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { sessionStore, useAuth } from '@/shared/auth'

/** Signs out when the token expires and drops cached data whenever a session ends. */
export default function SessionWatcher() {
  const queryClient = useQueryClient()
  const { expiresAt } = useAuth()

  useEffect(
    () =>
      sessionStore.subscribe(() => {
        // The next user of this tab must not see the previous user's data.
        if (!sessionStore.getSnapshot().session) queryClient.clear()
      }),
    [queryClient],
  )

  useEffect(() => {
    if (!expiresAt) return undefined

    const timer = setTimeout(() => sessionStore.end('expired'), Math.max(0, expiresAt - Date.now()))
    return () => clearTimeout(timer)
  }, [expiresAt])

  return null
}
