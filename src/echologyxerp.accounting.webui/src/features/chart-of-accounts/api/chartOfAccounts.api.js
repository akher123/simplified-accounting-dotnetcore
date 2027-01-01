import { httpClient } from '@/shared/api'

// The API limits all of these to the signed-in user's company.
export const getAccountTree = ({ signal } = {}) => httpClient.get('/chart-of-accounts/tree', { signal })

export const getGlAccounts = ({ signal } = {}) => httpClient.get('/chart-of-accounts/gl-accounts', { signal })

// What is created or renamed follows from the level of the node in the command.
export const createAccount = (command) => httpClient.post('/chart-of-accounts/create', command)

export const updateAccount = (command) => httpClient.put('/chart-of-accounts/update', command)

// Only GL heads can be deleted.
export const deleteGlAccount = (accountId) => httpClient.delete(`/chart-of-accounts/delete/${accountId}`)
