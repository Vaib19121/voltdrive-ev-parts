import { PackageSearch, Tag, X } from 'lucide-react'
import { Link } from 'react-router'
import { paths } from '@/app/router/paths'
import { ErrorState } from '@/shared/components/ErrorState'
import { PageHeader } from '@/shared/components/PageHeader'
import { PaginationBar } from '@/shared/components/PaginationBar'
import { SearchInput } from '@/shared/components/SearchInput'
import { Badge } from '@/shared/components/ui/badge'
import { Button } from '@/shared/components/ui/button'
import { formatNumber } from '@/shared/lib/formatters'
import { cn } from '@/shared/lib/utils'
import { categoryDescriptions, categoryLabels } from '../catalog.constants'
import { catalogHref } from '../catalog-params'
import { categoryIcons } from '../components/product-icons'
import { ProductGrid } from '../components/ProductGrid'
import { SortSelect } from '../components/SortSelect'
import { useCatalogParams } from '../hooks/useCatalogParams'
import { useProducts } from '../hooks/useProducts'
import { PRODUCT_CATEGORIES, type ProductCategory } from '../types/catalog.types'

const PAGE_SIZE = 12

export function CatalogPage() {
  const { filters, setFilters, clearFilters } = useCatalogParams()
  const { data, isPending, isError, error, refetch, isPlaceholderData, isFetching } = useProducts({ ...filters, pageSize: PAGE_SIZE })
  const hasRefinements = !!filters.q || !!filters.onSale || !!filters.brand

  const title = filters.category ? categoryLabels[filters.category] : 'All products'
  const description = filters.category
    ? categoryDescriptions[filters.category]
    : 'Chargers, batteries, charging stations, spare parts and accessories — delivered, or fitted at a service centre.'
  const resultLabel = data ? `${formatNumber(data.total)} ${data.total === 1 ? 'product' : 'products'}` : 'Loading…'
  const totalCount = data?.facets.categories.reduce((sum, c) => sum + c.count, 0)

  // Switching category keeps the sort but drops search, brand, offer filter and page.
  const categoryLink = (category: ProductCategory | undefined) => catalogHref(paths.products, { category, sort: filters.sort })

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <title>{`${title} | VoltDrive`}</title>
      <PageHeader title={title} description={description} />

      <nav aria-label="Product categories" className="-mx-4 mb-6 overflow-x-auto px-4 [scrollbar-width:none] sm:-mx-6 sm:px-6">
        <ul className="flex gap-2">
          {[undefined, ...PRODUCT_CATEGORIES].map((category) => {
            const active = filters.category === category
            const Icon = category ? categoryIcons[category] : PackageSearch
            const count = category ? data?.facets.categories.find((c) => c.value === category)?.count : totalCount
            return (
              <li key={category ?? 'all'} className="shrink-0">
                <Link
                  to={categoryLink(category)}
                  aria-current={active ? 'page' : undefined}
                  className={cn(
                    'flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-medium transition-colors hover:border-primary hover:text-foreground',
                    active ? 'border-primary bg-primary text-primary-foreground hover:text-primary-foreground' : 'text-muted-foreground',
                  )}
                >
                  <Icon className="size-4" aria-hidden />
                  {category ? categoryLabels[category] : 'All'}
                  {count !== undefined && <span className={cn('text-xs', active ? 'opacity-80' : 'text-muted-foreground')}>({count})</span>}
                </Link>
              </li>
            )
          })}
        </ul>
      </nav>

      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center">
        <SearchInput
          value={filters.q}
          placeholder={filters.category ? `Search ${categoryLabels[filters.category].toLowerCase()}` : 'Search by name, brand or SKU'}
          label="Search products"
          onCommit={(q) => setFilters({ q }, { replace: !!filters.q && !!q })}
        />
        <div className="flex items-center gap-2">
          <Button variant={filters.onSale ? 'default' : 'outline'} aria-pressed={!!filters.onSale} onClick={() => setFilters({ onSale: !filters.onSale || undefined })}>
            <Tag data-icon="inline-start" /> On offer
          </Button>
          <SortSelect value={filters.sort ?? 'popular'} onChange={(sort) => setFilters({ sort })} />
        </div>
      </div>

      <div className="mb-4 flex min-h-8 flex-wrap items-center gap-2">
        <p className="mr-auto text-sm text-muted-foreground" aria-live="polite">
          {resultLabel}
        </p>
        {filters.brand && (
          <Badge variant="secondary" className="gap-1 pr-1">
            Brand: {filters.brand}
            <button type="button" aria-label={`Remove brand filter ${filters.brand}`} className="rounded-full p-0.5 hover:bg-foreground/10" onClick={() => setFilters({ brand: undefined })}>
              <X className="size-3" />
            </button>
          </Badge>
        )}
        {hasRefinements && (
          <Button variant="ghost" size="sm" onClick={clearFilters}>
            Clear filters
          </Button>
        )}
      </div>

      {isError ? (
        <ErrorState title="Couldn’t load products" error={error} onRetry={() => refetch()} />
      ) : (
        <ProductGrid
          products={data?.items}
          isLoading={isPending}
          isRefreshing={isPlaceholderData && isFetching}
          emptyDescription={hasRefinements ? 'Try a different search or remove a filter.' : 'Nothing in this category yet. Check back soon.'}
          emptyAction={
            hasRefinements ? (
              <Button variant="outline" onClick={clearFilters}>
                Clear filters
              </Button>
            ) : (
              <Button asChild variant="outline">
                <Link to={paths.products}>See all products</Link>
              </Button>
            )
          }
        />
      )}

      {data && (
        <PaginationBar
          page={data.page}
          pageSize={data.pageSize}
          total={data.total}
          onPageChange={(page) => {
            setFilters({ page })
            window.scrollTo({ top: 0, behavior: 'smooth' })
          }}
          className="pt-8"
        />
      )}
    </div>
  )
}
