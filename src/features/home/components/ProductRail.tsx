import { ProductCard } from '@/features/catalog/components/ProductCard'
import { useProducts } from '@/features/catalog/hooks/useProducts'
import type { ProductFilters } from '@/features/catalog/types/catalog.types'
import { ErrorState } from '@/shared/components/ErrorState'
import { ScrollButtons } from '@/shared/components/ScrollButtons'
import { Skeleton } from '@/shared/components/ui/skeleton'
import { useScrollRow } from '@/shared/hooks/useScrollRow'
import { cn } from '@/shared/lib/utils'
import { SectionHeading } from './SectionHeading'

interface ProductRailProps {
  id: string
  title: string
  description?: string
  filters: ProductFilters
  viewAllTo: string
  className?: string
}

/** Horizontally scrollable row of product cards with "View all" into the filtered catalog. Hidden when empty. */
export function ProductRail({ id, title, description, filters, viewAllTo, className }: ProductRailProps) {
  const { data, isPending, isError, error, refetch } = useProducts({ pageSize: 8, ...filters })
  const { ref: rowRef, onScroll, canPrev, canNext, scroll } = useScrollRow<HTMLUListElement>(data?.items.length)

  if (data && data.items.length === 0) return null

  return (
    <section aria-labelledby={id} className={cn('mx-auto max-w-7xl px-4 py-10 sm:px-6', className)}>
      <SectionHeading id={id} title={title} description={description} viewAll={{ label: 'View more', to: viewAllTo }}>
        <ScrollButtons label={title} canPrev={canPrev} canNext={canNext} onScroll={scroll} className="hidden sm:flex" />
      </SectionHeading>
      {isError ? (
        <ErrorState title={`Couldn’t load ${title.toLowerCase()}`} error={error} onRetry={() => refetch()} />
      ) : (
        <ul
          ref={rowRef}
          onScroll={onScroll}
          className="-mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-smooth px-4 pb-4 [scrollbar-width:thin] sm:-mx-6 sm:px-6"
          aria-busy={isPending}
        >
          {isPending
            ? Array.from({ length: 4 }, (_, i) => (
                <li key={i} className="w-[78%] shrink-0 snap-start sm:w-[45%] lg:w-[calc(25%-12px)]">
                  <Skeleton className="aspect-[3/4] rounded-xl" />
                </li>
              ))
            : data.items.map((product) => (
                <li key={product.id} className="flex w-[78%] shrink-0 snap-start sm:w-[45%] lg:w-[calc(25%-12px)]">
                  <ProductCard product={product} className="w-full" />
                </li>
              ))}
        </ul>
      )}
    </section>
  )
}
