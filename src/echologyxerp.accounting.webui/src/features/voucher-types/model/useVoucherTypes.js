import { useQuery } from '@tanstack/react-query'
import { useListMutation } from '@/shared/hooks/useListMutation'
import { createVoucherType, getVoucherTypes, updateVoucherType } from '../api/voucherTypes.api'

export const voucherTypeKeys = { all: ['voucher-types'] }

export const useVoucherTypes = () => useQuery({ queryKey: voucherTypeKeys.all, queryFn: getVoucherTypes })

export const useSaveVoucherType = () =>
  useListMutation(
    ({ voucherTypeId, values }) =>
      voucherTypeId ? updateVoucherType(voucherTypeId, values) : createVoucherType(values),
    voucherTypeKeys.all,
  )
