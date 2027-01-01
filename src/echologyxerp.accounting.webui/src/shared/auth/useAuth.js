import { useSyncExternalStore } from 'react'
import { canAccess } from './permissions'
import { sessionStore } from './sessionStore'

export function useAuth() {
  const { session, endReason } = useSyncExternalStore(sessionStore.subscribe, sessionStore.getSnapshot)
  const user = session?.user ?? null

  return {
    user,
    expiresAt: session?.expiresAt ?? null,
    endReason,
    isAuthenticated: session !== null,
    can: (permission) => canAccess(user, permission),
    signIn: sessionStore.start,
    signOut: () => sessionStore.end('signed-out'),
  }
}
