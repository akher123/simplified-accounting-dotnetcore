import { describe, expect, it, vi } from 'vitest'
import { sessionStore } from './sessionStore'

const login = { accessToken: 'abc', expiresInMinutes: 10, user: { roleCode: 'SYS_ADMIN' } }

describe('sessionStore', () => {
  it('keeps the session in sessionStorage only', () => {
    sessionStore.start(login)

    expect(sessionStore.getToken()).toBe('abc')
    expect(JSON.parse(sessionStorage.getItem('erp.session')).token).toBe('abc')
    expect(localStorage.length).toBe(0)
  })

  it('removes the session when it ends', () => {
    sessionStore.start(login)
    sessionStore.end()

    expect(sessionStore.getToken()).toBeNull()
    expect(sessionStorage.getItem('erp.session')).toBeNull()
    expect(sessionStore.getSnapshot().endReason).toBe('signed-out')
  })

  it('will not hand out an expired token', () => {
    vi.useFakeTimers()
    sessionStore.start(login)
    vi.advanceTimersByTime(10 * 60_000 + 1)

    expect(sessionStore.getToken()).toBeNull()
    expect(sessionStore.getSnapshot().endReason).toBe('expired')
  })

  it('notifies subscribers until they unsubscribe', () => {
    const listener = vi.fn()
    const unsubscribe = sessionStore.subscribe(listener)

    sessionStore.start(login)
    unsubscribe()
    sessionStore.end()

    expect(listener).toHaveBeenCalledOnce()
  })
})
