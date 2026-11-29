import type { CreateOrderPayload, CreateOrderResponse } from '@/features/orders/types/order.types'
import { apiClient } from '@/shared/lib/api-client'

export const checkoutApi = {
  /** The Idempotency-Key makes a double-clicked or retried submit create only one order. */
  createOrder: (payload: CreateOrderPayload, idempotencyKey: string) =>
    apiClient
      .post<CreateOrderResponse>('/orders', payload, { headers: { 'Idempotency-Key': idempotencyKey } })
      .then((r) => r.data),

  /**
   * MOCK ONLY: stands in for the payment provider's hosted page. In production the
   * browser is redirected to the provider, and the provider's webhook tells the
   * backend the result — this endpoint does not exist on a real backend.
   */
  simulatePayment: (sessionId: string, outcome: 'success' | 'failure') =>
    apiClient.post<void>(`/payments/${encodeURIComponent(sessionId)}/simulate`, { outcome }).then(() => undefined),
}
