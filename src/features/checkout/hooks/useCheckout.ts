import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { toast } from 'sonner'
import type { CreateOrderPayload } from '@/features/orders/types/order.types'
import { queryKeys } from '@/shared/constants/query-keys'
import { getErrorMessage, getErrorStatus } from '@/shared/lib/api-client'
import { checkoutApi } from '../api/checkout.api'

export function useCreateOrder() {
  const queryClient = useQueryClient()
  // One key per checkout attempt: retries/double-clicks reuse it, a changed cart gets a new one.
  const [idempotencyKey, setIdempotencyKey] = useState(() => crypto.randomUUID())

  return useMutation({
    mutationFn: (payload: CreateOrderPayload) => checkoutApi.createOrder(payload, idempotencyKey),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.orders.all }),
    onError: (error) => {
      toast.error(getErrorMessage(error))
      if (getErrorStatus(error) === 409) {
        // Cart changed on the server (price, stock): show the new totals and start a fresh attempt.
        queryClient.invalidateQueries({ queryKey: queryKeys.cart })
        setIdempotencyKey(crypto.randomUUID())
      }
    },
  })
}
