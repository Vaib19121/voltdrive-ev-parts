import { apiClient } from '@/shared/lib/api-client'
import type { Paginated } from '@/shared/types/api.types'
import type { AdminProduct, AdminProductSummary, ProductInput, ProductStatus } from '../types/product-admin.types'

const path = (id: string) => `/admin/products/${encodeURIComponent(id)}`

export const adminProductsApi = {
  list: (params: Record<string, unknown>, signal?: AbortSignal) =>
    apiClient.get<Paginated<AdminProductSummary>>('/admin/products', { params, signal }).then((r) => r.data),
  get: (id: string, signal?: AbortSignal) => apiClient.get<AdminProduct>(path(id), { signal }).then((r) => r.data),
  create: (input: ProductInput) => apiClient.post<AdminProduct>('/admin/products', input).then((r) => r.data),
  update: (id: string, input: ProductInput) => apiClient.patch<AdminProduct>(path(id), input).then((r) => r.data),
  setStatus: (id: string, status: ProductStatus) => apiClient.patch<AdminProduct>(path(id), { status }).then((r) => r.data),
  /** Uploads a product photo to object storage; returns its public URL for the imageUrl field. */
  uploadImage: (file: File) => {
    const form = new FormData()
    form.append('file', file)
    // apiClient defaults to JSON, which would serialize the FormData; send it as multipart instead.
    return apiClient
      .post<{ url: string }>('/admin/products/images', form, { headers: { 'Content-Type': 'multipart/form-data' } })
      .then((r) => r.data.url)
  },
  remove: (id: string) => apiClient.delete<void>(path(id)).then(() => undefined),
}
