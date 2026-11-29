import { Badge } from '@/shared/components/ui/badge'
import { cn } from '@/shared/lib/utils'
import { productStatusLabels } from '../products.constants'
import type { ProductStatus } from '../types/product-admin.types'

const styles: Record<ProductStatus, string> = {
  draft: 'bg-amber-500/15 text-amber-800 dark:text-amber-300',
  published: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300',
  archived: 'bg-muted text-muted-foreground',
}

export function ProductStatusBadge({ status }: { status: ProductStatus }) {
  return (
    <Badge variant="secondary" className={cn(styles[status])}>
      {productStatusLabels[status]}
    </Badge>
  )
}
