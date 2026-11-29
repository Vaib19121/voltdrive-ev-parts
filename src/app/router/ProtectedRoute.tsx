import { Navigate, Outlet, useLocation } from 'react-router'
import { useAuth } from '@/features/auth/hooks/useAuth'
import { LoadingState } from '@/shared/components/LoadingState'
import { paths } from './paths'

/** Requires a signed-in user. Remembers where they were going so login can send them back. */
export function ProtectedRoute() {
  const { isAuthenticated, isLoading } = useAuth()
  const location = useLocation()

  if (isLoading) return <LoadingState label="Checking your session…" />
  if (!isAuthenticated) {
    return <Navigate to={paths.login} replace state={{ from: location.pathname + location.search }} />
  }
  return <Outlet />
}
