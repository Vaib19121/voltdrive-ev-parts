import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { queryKeys } from '@/shared/constants/query-keys'
import { adminOrdersApi } from '../api/admin-orders.api'
import type { UpdateOrderStatusPayload } from '../types/admin-order.types'

export function useAdminOrders(params: Record<string, unknown>) {
  return useQuery({
    queryKey: queryKeys.admin.orders.list(params),
    queryFn: ({ signal }) => adminOrdersApi.list(params, signal),
    placeholderData: keepPreviousData,
  })
}

export function useAdminOrder(orderId: string) {
  return useQuery({
    queryKey: queryKeys.admin.orders.detail(orderId),
    queryFn: ({ signal }) => adminOrdersApi.get(orderId, signal),
  })
}

export function useUpdateOrderStatus(orderId: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (payload: UpdateOrderStatusPayload) => adminOrdersApi.updateStatus(orderId, payload),
    onSuccess: (order) => {
      queryClient.setQueryData(queryKeys.admin.orders.detail(order.id), order)
      // Lists, dashboard KPIs and the customer's own order view all change.
      queryClient.invalidateQueries({ queryKey: queryKeys.admin.all })
      queryClient.invalidateQueries({ queryKey: queryKeys.orders.all })
      toast.success('Order status updated')
    },
  })
}
