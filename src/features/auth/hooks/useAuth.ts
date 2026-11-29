import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useLocation, useNavigate } from 'react-router'
import { toast } from 'sonner'
import { getDefaultAdminPath } from '@/app/config/admin-nav'
import { STAFF_ROLES, type Role } from '@/app/config/constants'
import { paths } from '@/app/router/paths'
import { queryKeys } from '@/shared/constants/query-keys'
import { authSession, getErrorMessage, getErrorStatus } from '@/shared/lib/api-client'
import { authApi } from '../api/auth.api'
import type { AuthResponse, User } from '../types/auth.types'

/**
 * Current user. Resolves to `null` when signed out (instead of erroring),
 * so guards can tell "loading" from "anonymous".
 */
export function useMe() {
  return useQuery<User | null>({
    queryKey: queryKeys.auth.me,
    queryFn: async () => {
      try {
        return await authApi.me()
      } catch (error) {
        if (getErrorStatus(error) === 401) return null
        throw error
      }
    },
    staleTime: Infinity,
  })
}

export function useAuth() {
  const { data: user = null, isPending } = useMe()
  return {
    user,
    isLoading: isPending,
    isAuthenticated: !!user,
    hasRole: (...roles: Role[]) => !!user && roles.includes(user.role),
    isStaff: !!user && STAFF_ROLES.includes(user.role),
  }
}

/** Where a user lands after signing in when no `from` location was recorded. */
export function getHomePathForRole(role: Role) {
  return STAFF_ROLES.includes(role) ? getDefaultAdminPath(role) : paths.home
}

function useOnAuthenticated() {
  const queryClient = useQueryClient()
  const navigate = useNavigate()
  const location = useLocation()

  return ({ user, accessToken }: AuthResponse) => {
    authSession.setToken(accessToken)
    queryClient.setQueryData(queryKeys.auth.me, user)
    const from = (location.state as { from?: string } | null)?.from
    navigate(from ?? getHomePathForRole(user.role), { replace: true })
  }
}

export function useLogin() {
  const onAuthenticated = useOnAuthenticated()
  return useMutation({
    mutationFn: authApi.login,
    onSuccess: (data) => {
      onAuthenticated(data)
      toast.success(`Welcome back, ${data.user.name.split(' ')[0]}!`)
    },
  })
}

export function useRegister() {
  const onAuthenticated = useOnAuthenticated()
  return useMutation({
    mutationFn: authApi.register,
    onSuccess: (data) => {
      onAuthenticated(data)
      toast.success('Your account is ready.')
    },
  })
}

export function useForgotPassword() {
  return useMutation({ mutationFn: authApi.forgotPassword })
}

export function useLogout() {
  const queryClient = useQueryClient()
  const navigate = useNavigate()
  return useMutation({
    mutationFn: authApi.logout,
    onSettled: (_data, error) => {
      // Clear local state even if the server call failed.
      authSession.setToken(null)
      // Update the session query in place (observers stay subscribed), then drop
      // every other cached query so no user data lingers. `clear()` would orphan
      // the header's `auth.me` observer and leave it showing the old user.
      queryClient.setQueryData(queryKeys.auth.me, null)
      queryClient.removeQueries({ predicate: (query) => query.queryKey[0] !== queryKeys.auth.me[0] })
      navigate(paths.home, { replace: true })
      if (error) toast.error(getErrorMessage(error))
      else toast.success('You have been signed out.')
    },
  })
}
