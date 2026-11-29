import { apiClient } from '@/shared/lib/api-client'
import type { AddToCartPayload, Cart } from '../types/cart.types'

export const cartApi = {
  get: (signal?: AbortSignal) => apiClient.get<Cart>('/cart', { signal }).then((r) => r.data),
  addItem: (payload: AddToCartPayload) => apiClient.post<Cart>('/cart/items', payload).then((r) => r.data),
  updateItem: (lineId: string, quantity: number) =>
    apiClient.patch<Cart>(`/cart/items/${lineId}`, { quantity }).then((r) => r.data),
  removeItem: (lineId: string) => apiClient.delete<Cart>(`/cart/items/${lineId}`).then((r) => r.data),
  applyPromo: (code: string) => apiClient.put<Cart>('/cart/promo', { code }).then((r) => r.data),
  removePromo: () => apiClient.delete<Cart>('/cart/promo').then((r) => r.data),
}
