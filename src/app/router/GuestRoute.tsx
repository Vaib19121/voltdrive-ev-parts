import { Navigate, Outlet, useLocation } from 'react-router'
import { getHomePathForRole, useAuth } from '@/features/auth/hooks/useAuth'
import { LoadingState } from '@/shared/components/LoadingState'

/**
 * Login/register pages: signed-in users are sent on instead. Honours the same
 * `from` state as the login mutation so both redirects agree right after sign-in.
 */
export function GuestRoute() {
  const { user, isLoading } = useAuth()
  const location = useLocation()

  if (isLoading) return <LoadingState />
  if (user) {
    const from = (location.state as { from?: string } | null)?.from
    return <Navigate to={from ?? getHomePathForRole(user.role)} replace />
  }
  return <Outlet />
}
