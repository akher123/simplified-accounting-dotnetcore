// The signed-in session, kept in sessionStorage so it ends when the tab is closed.
// A small external store so both React (useSyncExternalStore) and the HTTP client can read it.

const STORAGE_KEY = 'erp.session'
const listeners = new Set()

const isLive = (session) => Boolean(session?.token && session.user && session.expiresAt > Date.now())

function readStoredSession() {
  try {
    const session = JSON.parse(sessionStorage.getItem(STORAGE_KEY))
    return isLive(session) ? session : null
  } catch {
    return null
  }
}

function writeStoredSession(session) {
  try {
    if (session) sessionStorage.setItem(STORAGE_KEY, JSON.stringify(session))
    else sessionStorage.removeItem(STORAGE_KEY)
  } catch {
    // Storage can be blocked; the session then lasts until the page is reloaded.
  }
}

/** endReason is null, 'expired' or 'signed-out'. */
let state = { session: readStoredSession(), endReason: null }

function publish(next) {
  state = next
  writeStoredSession(next.session)
  listeners.forEach((listener) => listener())
}

function end(endReason = 'signed-out') {
  if (state.session) publish({ session: null, endReason })
}

export const sessionStore = {
  subscribe(listener) {
    listeners.add(listener)
    return () => listeners.delete(listener)
  },

  getSnapshot: () => state,

  /** Takes the API's login result. */
  start({ accessToken, expiresInMinutes, user }) {
    const expiresAt = Date.now() + expiresInMinutes * 60_000
    publish({ session: { token: accessToken, expiresAt, user }, endReason: null })
  },

  end,

  getToken() {
    if (!state.session) return null
    if (!isLive(state.session)) {
      end('expired')
      return null
    }
    return state.session.token
  },

  reset: () => publish({ session: null, endReason: null }),
}
