import { useQueryClient } from '@tanstack/react-query'
import { type ReactNode, useEffect } from 'react'
import { useMe } from '@/features/auth/hooks/useAuth'
import { queryKeys } from '@/shared/constants/query-keys'
import { authSession } from '@/shared/lib/api-client'

/**
 * Starts the session bootstrap (GET /auth/me, which silently refreshes the
 * access token if a refresh cookie exists) and signs the user out locally when
 * a later refresh fails.
 */
export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient()
  useMe()

  useEffect(() => {
    authSession.onExpired(() => queryClient.setQueryData(queryKeys.auth.me, null))
  }, [queryClient])

  return children
}
