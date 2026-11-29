import { apiClient } from '@/shared/lib/api-client'
import type { DashboardData } from '../types/dashboard.types'

export const dashboardApi = {
  get: (days: number, signal?: AbortSignal) =>
    apiClient.get<DashboardData>('/admin/dashboard', { params: { days }, signal }).then((r) => r.data),
}
