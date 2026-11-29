import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { queryKeys } from '@/shared/constants/query-keys'
import { getErrorMessage } from '@/shared/lib/api-client'
import { adminProductsApi } from '../api/admin-products.api'
import type { AdminProduct, ProductInput, ProductStatus } from '../types/product-admin.types'

export function useAdminProducts(params: Record<string, unknown>) {
  return useQuery({
    queryKey: queryKeys.admin.products.list(params),
    queryFn: ({ signal }) => adminProductsApi.list(params, signal),
    placeholderData: keepPreviousData,
  })
}

export function useAdminProduct(productId: string) {
  return useQuery({
    queryKey: queryKeys.admin.products.detail(productId),
    queryFn: ({ signal }) => adminProductsApi.get(productId, signal),
  })
}

/** Product changes affect both admin lists and the public catalogue. */
function useInvalidateProducts() {
  const queryClient = useQueryClient()
  return (product?: AdminProduct) => {
    if (product) queryClient.setQueryData(queryKeys.admin.products.detail(product.id), product)
    queryClient.invalidateQueries({ queryKey: queryKeys.admin.products.all })
    queryClient.invalidateQueries({ queryKey: queryKeys.products.all })
  }
}

export function useSaveProduct(productId?: string) {
  const invalidate = useInvalidateProducts()
  return useMutation({
    mutationFn: (input: ProductInput) => (productId ? adminProductsApi.update(productId, input) : adminProductsApi.create(input)),
    onSuccess: (product) => {
      invalidate(product)
      toast.success(productId ? 'Product saved' : 'Product created')
    },
  })
}

export function useSetProductStatus() {
  const invalidate = useInvalidateProducts()
  return useMutation({
    mutationFn: ({ id, status }: { id: string; status: ProductStatus }) => adminProductsApi.setStatus(id, status),
    onSuccess: (product) => {
      invalidate(product)
      toast.success(`${product.name} is now ${product.status}`)
    },
    onError: (error) => toast.error(getErrorMessage(error)),
  })
}

export function useDeleteProduct() {
  const invalidate = useInvalidateProducts()
  return useMutation({
    mutationFn: adminProductsApi.remove,
    onSuccess: () => {
      invalidate()
      toast.success('Draft deleted')
    },
    onError: (error) => toast.error(getErrorMessage(error)),
  })
}
