import { keepPreviousData, useMutation, useQuery } from '@tanstack/react-query'
import { queryKeys } from '@/shared/constants/query-keys'
import type { PaginationParams } from '@/shared/types/api.types'
import { ordersApi } from '../api/orders.api'

export const ORDERS_PAGE_SIZE = 5

export function useMyOrders(params: PaginationParams) {
  return useQuery({
    queryKey: queryKeys.orders.mine(params),
    queryFn: ({ signal }) => ordersApi.listMine({ pageSize: ORDERS_PAGE_SIZE, ...params }, signal),
    placeholderData: keepPreviousData,
  })
}

export function useOrder(orderId: string) {
  return useQuery({
    queryKey: queryKeys.orders.detail(orderId),
    queryFn: ({ signal }) => ordersApi.get(orderId, signal),
  })
}

export function useRetryPayment() {
  return useMutation({ mutationFn: ordersApi.retryPayment })
}
