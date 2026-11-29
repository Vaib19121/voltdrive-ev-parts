import type { ProductStatus } from './types/product-admin.types'

export const productStatusLabels: Record<ProductStatus, string> = { draft: 'Draft', published: 'Published', archived: 'Archived' }
