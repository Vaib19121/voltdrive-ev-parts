import { apiClient } from '@/shared/lib/api-client'
import { toCatalogSearchParams } from '../catalog-params'
import type { Product, ProductFilters, ProductListResponse } from '../types/catalog.types'

export const catalogApi = {
  list: (filters: ProductFilters, signal?: AbortSignal) =>
    apiClient.get<ProductListResponse>('/products', { params: toCatalogSearchParams(filters), signal }).then((r) => r.data),
  get: (productId: string, signal?: AbortSignal) =>
    apiClient.get<Product>(`/products/${encodeURIComponent(productId)}`, { signal }).then((r) => r.data),
}
