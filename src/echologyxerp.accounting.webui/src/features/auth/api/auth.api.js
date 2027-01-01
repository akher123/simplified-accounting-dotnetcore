import { httpClient } from '@/shared/api'

/** @returns {Promise<{ accessToken: string, expiresInMinutes: number, user: object }>} */
export function login({ userName, password }) {
  return httpClient.post('/auth/login', { userName, password }, { auth: false })
}
