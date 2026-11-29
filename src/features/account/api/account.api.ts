import type { User } from '@/features/auth/types/auth.types'
import { apiClient } from '@/shared/lib/api-client'

export interface UpdateProfilePayload {
  name: string
  phone?: string
}

export const accountApi = {
  updateProfile: (payload: UpdateProfilePayload) => apiClient.patch<User>('/users/me', payload).then((r) => r.data),
}
