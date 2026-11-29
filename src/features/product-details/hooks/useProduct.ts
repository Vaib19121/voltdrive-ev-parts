import { useQuery, useQueryClient } from '@tanstack/react-query'
import { catalogApi } from '@/features/catalog/api/catalog.api'
import { queryKeys } from '@/shared/constants/query-keys'

/** Shared query options so other features (compare, quick view) reuse the same cache entries. */
export const productQuery = (productId: string) => ({
  queryKey: queryKeys.products.detail(productId),
  queryFn: ({ signal }: { signal: AbortSignal }) => catalogApi.get(productId, signal),
  staleTime: 5 * 60_000,
})

export function useProduct(productId: string) {
  return useQuery({ ...productQuery(productId), enabled: !!productId })
}

/** Warm the details cache (e.g. on card hover) so the details page opens instantly. */
export function usePrefetchProduct() {
  const queryClient = useQueryClient()
  return (productId: string) => queryClient.prefetchQuery(productQuery(productId))
}
