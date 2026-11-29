import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import type { Role } from '@/app/config/constants'
import { queryKeys } from '@/shared/constants/query-keys'
import { getErrorMessage } from '@/shared/lib/api-client'
import { adminUsersApi } from '../api/users.api'
import type { AdminUserDetail, UserStatus } from '../types/user-admin.types'

export function useAdminUsers(params: Record<string, unknown>) {
  return useQuery({
    queryKey: queryKeys.admin.users.list(params),
    queryFn: ({ signal }) => adminUsersApi.list(params, signal),
    placeholderData: keepPreviousData,
  })
}

export function useAdminUser(userId: string) {
  return useQuery({
    queryKey: queryKeys.admin.users.detail(userId),
    queryFn: ({ signal }) => adminUsersApi.get(userId, signal),
  })
}

function useUserMutation<TVars>(fn: (vars: TVars) => Promise<AdminUserDetail>, successMessage: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: fn,
    onSuccess: (user) => {
      queryClient.setQueryData(queryKeys.admin.users.detail(user.id), user)
      queryClient.invalidateQueries({ queryKey: queryKeys.admin.users.all })
      toast.success(successMessage)
    },
    onError: (error) => toast.error(getErrorMessage(error)),
  })
}

export const useSetUserStatus = () =>
  useUserMutation(({ userId, status }: { userId: string; status: UserStatus }) => adminUsersApi.setStatus(userId, status), 'Account status updated')

export const useSetUserRole = () =>
  useUserMutation(({ userId, role }: { userId: string; role: Role }) => adminUsersApi.setRole(userId, role), 'Role updated')
