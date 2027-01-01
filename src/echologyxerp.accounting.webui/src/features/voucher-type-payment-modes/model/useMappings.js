import { useQuery } from '@tanstack/react-query'
import { useListMutation } from '@/shared/hooks/useListMutation'
import { getMappedModeIds, getMappings, setMappedModes } from '../api/mappings.api'

const mappingKeys = {
  all: ['voucher-type-payment-modes'],
  list: ['voucher-type-payment-modes', 'list'],
  ids: (voucherTypeId) => ['voucher-type-payment-modes', 'ids', voucherTypeId],
}

// The names in this list are edited on other pages, so it is read again on every visit.
export const useMappings = () => useQuery({ queryKey: mappingKeys.list, queryFn: getMappings, staleTime: 0 })

// Not cached: the checkboxes take their starting state from this answer.
export const useMappedModeIds = (voucherTypeId) =>
  useQuery({
    queryKey: mappingKeys.ids(voucherTypeId),
    queryFn: ({ signal }) => getMappedModeIds(voucherTypeId, { signal }),
    enabled: Boolean(voucherTypeId),
    gcTime: 0,
  })

export const useSaveMappedModes = () => useListMutation(setMappedModes, mappingKeys.all)
