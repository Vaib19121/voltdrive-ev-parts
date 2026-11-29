import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { useAuth } from '@/features/auth/hooks/useAuth'
import { queryKeys } from '@/shared/constants/query-keys'
import { getErrorMessage } from '@/shared/lib/api-client'
import { cartApi } from '../api/cart.api'
import type { Cart } from '../types/cart.types'

/** Server-owned cart. Only fetched for signed-in users. */
export function useCart() {
  const { isAuthenticated } = useAuth()
  return useQuery({
    queryKey: queryKeys.cart,
    queryFn: ({ signal }) => cartApi.get(signal),
    enabled: isAuthenticated,
  })
}

/**
 * Every cart endpoint returns the full, re-priced cart, so mutations write the
 * response straight into the cache instead of refetching.
 */
function useCartMutation<TVars>(mutationFn: (vars: TVars) => Promise<Cart>, options: { silentError?: boolean } = {}) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn,
    onSuccess: (cart) => queryClient.setQueryData(queryKeys.cart, cart),
    onError: (error) => {
      if (!options.silentError) toast.error(getErrorMessage(error))
      // Our copy may be stale (e.g. item removed in another tab) — resync.
      queryClient.invalidateQueries({ queryKey: queryKeys.cart })
    },
  })
}

export const useAddToCart = () => useCartMutation(cartApi.addItem)

export const useUpdateCartItem = () =>
  useCartMutation(({ lineId, quantity }: { lineId: string; quantity: number }) => cartApi.updateItem(lineId, quantity))

export const useRemoveCartItem = () => useCartMutation((lineId: string) => cartApi.removeItem(lineId))

/** Promo errors are shown inline on the field, not as a toast. */
export const useApplyPromo = () => useCartMutation((code: string) => cartApi.applyPromo(code), { silentError: true })

export const useRemovePromo = () => useCartMutation(() => cartApi.removePromo())
