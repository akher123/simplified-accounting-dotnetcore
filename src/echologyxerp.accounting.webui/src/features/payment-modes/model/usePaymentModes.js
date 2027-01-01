import { useQuery } from '@tanstack/react-query'
import { useListMutation } from '@/shared/hooks/useListMutation'
import { createPaymentMode, getPaymentModes, updatePaymentMode } from '../api/paymentModes.api'

export const paymentModeKeys = { all: ['payment-modes'] }

export const usePaymentModes = () => useQuery({ queryKey: paymentModeKeys.all, queryFn: getPaymentModes })

export const useSavePaymentMode = () =>
  useListMutation(
    ({ paymentModeId, values }) =>
      paymentModeId ? updatePaymentMode(paymentModeId, values) : createPaymentMode(values),
    paymentModeKeys.all,
  )
