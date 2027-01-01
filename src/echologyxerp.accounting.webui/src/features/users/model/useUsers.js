import { useQuery } from '@tanstack/react-query'
import { useListMutation } from '@/shared/hooks/useListMutation'
import { createUser, getRoles, getUsers, updateUser } from '../api/users.api'

const userKeys = { all: ['users'], roles: ['roles'] }

export const useUsers = () => useQuery({ queryKey: userKeys.all, queryFn: getUsers })

export const useRoles = () => useQuery({ queryKey: userKeys.roles, queryFn: getRoles })

export const useSaveUser = () =>
  useListMutation(
    ({ userId, values }) => (userId ? updateUser(userId, values) : createUser(values)),
    userKeys.all,
  )
