import { configureHttpClient } from '@/shared/api'
import { sessionStore } from './sessionStore'

/** Sends the session token with API calls and ends the session when the API rejects it. */
export function connectHttpClient() {
  configureHttpClient({
    tokenProvider: sessionStore.getToken,
    onUnauthorized: () => sessionStore.end('expired'),
  })
}
