import type { Role } from '@/app/config/constants'
import { apiClient } from '@/shared/lib/api-client'
import type { Paginated } from '@/shared/types/api.types'
import type { AdminUser, AdminUserDetail, UserStatus } from '../types/user-admin.types'

export const adminUsersApi = {
  list: (params: Record<string, unknown>, signal?: AbortSignal) =>
    apiClient.get<Paginated<AdminUser>>('/admin/users', { params, signal }).then((r) => r.data),
  get: (userId: string, signal?: AbortSignal) =>
    apiClient.get<AdminUserDetail>(`/admin/users/${encodeURIComponent(userId)}`, { signal }).then((r) => r.data),
  setStatus: (userId: string, status: UserStatus) =>
    apiClient.patch<AdminUserDetail>(`/admin/users/${encodeURIComponent(userId)}/status`, { status }).then((r) => r.data),
  setRole: (userId: string, role: Role) =>
    apiClient.patch<AdminUserDetail>(`/admin/users/${encodeURIComponent(userId)}/role`, { role }).then((r) => r.data),
}
