import { httpClient } from '@/shared/api'

// The API limits all of these to the signed-in user's company.
export const getCostCenters = ({ signal } = {}) => httpClient.get('/cost-centers/get-cost-centers', { signal })

// The database assigns the cost center code, so none is sent.
export const createCostCenter = (costCenter) => httpClient.post('/cost-centers/create-cost-center', costCenter)

export const updateCostCenter = (costCenterId, costCenter) =>
  httpClient.put(`/cost-centers/update-cost-center/${costCenterId}`, costCenter)

export const deleteCostCenter = (costCenterId) => httpClient.delete(`/cost-centers/delete-cost-center/${costCenterId}`)

export const getCostCenterGroups = ({ signal } = {}) =>
  httpClient.get('/cost-center-groups/get-cost-center-groups', { signal })

export const createCostCenterGroup = (group) => httpClient.post('/cost-center-groups/create-cost-center-group', group)

export const updateCostCenterGroup = (groupId, group) =>
  httpClient.put(`/cost-center-groups/update-cost-center-group/${groupId}`, group)

export const deleteCostCenterGroup = (groupId) =>
  httpClient.delete(`/cost-center-groups/delete-cost-center-group/${groupId}`)
