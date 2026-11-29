import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { useNavigate } from 'react-router'
import { toast } from 'sonner'
import { paths } from '@/app/router/paths'
import { queryKeys } from '@/shared/constants/query-keys'
import { getErrorMessage } from '@/shared/lib/api-client'
import { checkoutApi } from '../api/checkout.api'

export interface PaymentSession {
  orderId: string
  sessionId: string
  amount: number
  currency: string
}

export type PaymentResult = 'success' | 'failure' | 'cancelled'

/**
 * Drives the hand-off to the payment provider and back. The order page re-reads
 * the order from the server afterwards — the browser never decides it's paid.
 */
export function usePaymentFlow() {
  const [session, setSession] = useState<PaymentSession | null>(null)
  const queryClient = useQueryClient()
  const navigate = useNavigate()

  const finish = (orderId: string, result: PaymentResult) => {
    setSession(null)
    queryClient.invalidateQueries({ queryKey: queryKeys.orders.all })
    queryClient.invalidateQueries({ queryKey: queryKeys.cart })
    navigate(paths.account.orderDetails(orderId), { replace: true, state: { paymentResult: result } })
  }

  const simulate = useMutation({
    mutationFn: ({ sessionId, outcome }: { sessionId: string; outcome: 'success' | 'failure' }) =>
      checkoutApi.simulatePayment(sessionId, outcome),
    onSuccess: (_data, { outcome }) => session && finish(session.orderId, outcome),
    onError: (error) => toast.error(getErrorMessage(error)),
  })

  return {
    session,
    start: setSession,
    pay: (outcome: 'success' | 'failure') => session && simulate.mutate({ sessionId: session.sessionId, outcome }),
    cancel: () => session && finish(session.orderId, 'cancelled'),
    isProcessing: simulate.isPending,
  }
}
