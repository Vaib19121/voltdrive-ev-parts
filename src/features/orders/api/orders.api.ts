import { apiClient } from '@/shared/lib/api-client'
import type { Paginated, PaginationParams } from '@/shared/types/api.types'
import type { CreateOrderResponse, Order, OrderSummary } from '../types/order.types'

export const ordersApi = {
  listMine: (params: PaginationParams, signal?: AbortSignal) =>
    apiClient.get<Paginated<OrderSummary>>('/users/me/orders', { params, signal }).then((r) => r.data),
  get: (orderId: string, signal?: AbortSignal) =>
    apiClient.get<Order>(`/orders/${encodeURIComponent(orderId)}`, { signal }).then((r) => r.data),
  /** Starts a new payment attempt for an unpaid order. */
  retryPayment: (orderId: string) =>
    apiClient.post<CreateOrderResponse['payment']>(`/orders/${encodeURIComponent(orderId)}/payment`).then((r) => r.data),
}
