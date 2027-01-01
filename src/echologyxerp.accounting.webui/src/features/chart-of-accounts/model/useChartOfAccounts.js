import { useQuery } from '@tanstack/react-query'
import { useListMutation } from '@/shared/hooks/useListMutation'
import { createAccount, getAccountTree, getGlAccounts, updateAccount } from '../api/chartOfAccounts.api'

// A change to the chart refreshes everything under `all`.
export const chartKeys = {
  all: ['chart-of-accounts'],
  tree: ['chart-of-accounts', 'tree'],
  glAccounts: ['chart-of-accounts', 'gl-accounts'],
}

// Other screens add accounts too (a new supplier gets one), so the tree is read again on each visit.
export const useAccountTree = () => useQuery({ queryKey: chartKeys.tree, queryFn: getAccountTree, staleTime: 0 })

export const useGlAccounts = () => useQuery({ queryKey: chartKeys.glAccounts, queryFn: getGlAccounts })

export const useSaveAccount = () =>
  useListMutation(
    ({ isNew, command }) => (isNew ? createAccount(command) : updateAccount(command)),
    chartKeys.all,
  )
