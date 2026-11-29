import { PackageSearch } from 'lucide-react'
import type { ReactNode } from 'react'
import { EmptyState } from '@/shared/components/EmptyState'
import { Skeleton } from '@/shared/components/ui/skeleton'
import { cn } from '@/shared/lib/utils'
import type { ProductSummary } from '../types/catalog.types'
import { ProductCard } from './ProductCard'

interface ProductGridProps {
  products: ProductSummary[] | undefined
  isLoading: boolean
  /** Showing previous results while new ones load. */
  isRefreshing?: boolean
  skeletonCount?: number
  emptyTitle?: string
  emptyDescription?: string
  emptyAction?: ReactNode
}

export function ProductGrid({
  products,
  isLoading,
  isRefreshing,
  skeletonCount = 8,
  emptyTitle = 'No products match',
  emptyDescription = 'Try a different search or remove a filter.',
  emptyAction,
}: ProductGridProps) {
  const grid = 'grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4'
  if (isLoading || !products) {
    return (
      <ul className={grid} aria-busy="true" aria-label="Loading products">
        {Array.from({ length: skeletonCount }, (_, i) => (
          <li key={i}>
            <Skeleton className="aspect-[3/4] rounded-xl" />
          </li>
        ))}
      </ul>
    )
  }
  if (!products.length) return <EmptyState icon={PackageSearch} title={emptyTitle} description={emptyDescription} action={emptyAction} />
  return (
    <ul className={cn(grid, 'transition-opacity', isRefreshing && 'opacity-60')} aria-busy={isRefreshing}>
      {products.map((product) => (
        <li key={product.id} className="flex">
          <ProductCard product={product} className="w-full" />
        </li>
      ))}
    </ul>
  )
}
