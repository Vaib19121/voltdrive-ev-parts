import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { queryKeys } from '@/shared/constants/query-keys'
import { catalogApi } from '../api/catalog.api'
import type { ProductFilters } from '../types/catalog.types'

export function useProducts(filters: ProductFilters, options: { enabled?: boolean } = {}) {
  return useQuery({
    queryKey: queryKeys.products.list(filters),
    queryFn: ({ signal }) => catalogApi.list(filters, signal),
    // Keep showing the previous results while the next set loads (no layout jump).
    placeholderData: keepPreviousData,
    enabled: options.enabled,
  })
}
