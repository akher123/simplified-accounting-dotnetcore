import { useEffect, useRef } from 'react'
import { useBlocker } from 'react-router'

/**
 * Warns before unsaved changes are left behind. Render a dialog while `blocker.state` is "blocked".
 * Call `allowLeave` just before navigating away on purpose.
 */
export function useUnsavedGuard(isDirty) {
  const isAllowed = useRef(false)

  const blocker = useBlocker(
    ({ currentLocation, nextLocation }) =>
      isDirty &&
      !isAllowed.current &&
      nextLocation.pathname !== currentLocation.pathname &&
      // Signing out, or an expired session, must not be held back.
      nextLocation.pathname !== '/login',
  )

  useEffect(() => {
    if (!isDirty) return undefined

    const warn = (event) => {
      event.preventDefault()
      event.returnValue = ''
    }
    window.addEventListener('beforeunload', warn)
    return () => window.removeEventListener('beforeunload', warn)
  }, [isDirty])

  const allowLeave = () => {
    isAllowed.current = true
  }

  return { blocker, allowLeave }
}
