import { apiClient } from '@/shared/lib/api-client'
import type { Paginated } from '@/shared/types/api.types'
import type { AdminOrder, AdminOrderSummary, UpdateOrderStatusPayload } from '../types/admin-order.types'

export const adminOrdersApi = {
  list: (params: Record<string, unknown>, signal?: AbortSignal) =>
    apiClient.get<Paginated<AdminOrderSummary>>('/admin/orders', { params, signal }).then((r) => r.data),
  get: (orderId: string, signal?: AbortSignal) =>
    apiClient.get<AdminOrder>(`/admin/orders/${encodeURIComponent(orderId)}`, { signal }).then((r) => r.data),
  updateStatus: (orderId: string, payload: UpdateOrderStatusPayload) =>
    apiClient.patch<AdminOrder>(`/admin/orders/${encodeURIComponent(orderId)}/status`, payload).then((r) => r.data),
}
