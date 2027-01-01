import { httpClient } from '@/shared/api'

export const changePassword = ({ currentPassword, newPassword }) =>
  httpClient.post('/auth/change-password', { currentPassword, newPassword })

/** @returns {Promise<{ accessToken: string, expiresInMinutes: number, user: object }>} */
export function login({ userName, password }) {
  return httpClient.post('/auth/login', { userName, password }, { auth: false })
}
