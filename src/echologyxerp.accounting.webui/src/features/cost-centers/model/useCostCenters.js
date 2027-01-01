import { useQuery } from '@tanstack/react-query'
import { useListMutation } from '@/shared/hooks/useListMutation'
import {
  createCostCenter,
  createCostCenterGroup,
  getCostCenterGroups,
  getCostCenters,
  updateCostCenter,
  updateCostCenterGroup,
} from '../api/costCenters.api'

// One root for both lists: the cost center list shows the group names.
export const costCenterKeys = {
  all: ['cost-centers'],
  centers: ['cost-centers', 'centers'],
  groups: ['cost-centers', 'groups'],
}

export const useCostCenters = () => useQuery({ queryKey: costCenterKeys.centers, queryFn: getCostCenters })

export const useCostCenterGroups = () => useQuery({ queryKey: costCenterKeys.groups, queryFn: getCostCenterGroups })

export const useSaveCostCenter = () =>
  useListMutation(
    ({ costCenterId, values }) => (costCenterId ? updateCostCenter(costCenterId, values) : createCostCenter(values)),
    costCenterKeys.all,
  )

export const useSaveCostCenterGroup = () =>
  useListMutation(
    ({ groupId, values }) => (groupId ? updateCostCenterGroup(groupId, values) : createCostCenterGroup(values)),
    costCenterKeys.all,
  )
