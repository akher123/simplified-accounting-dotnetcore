import { httpClient } from '@/shared/api'

// Administrators only. The list includes inactive users, as the old page did.
export const getUsers = ({ signal } = {}) =>
  httpClient.get('/users/get-users', { params: { includeInactive: true }, signal })

export const getRoles = ({ signal } = {}) => httpClient.get('/users/get-roles', { signal })

export const createUser = (user) => httpClient.post('/users/create-user', user)

export const updateUser = (userId, user) => httpClient.put(`/users/update-user/${userId}`, user)
