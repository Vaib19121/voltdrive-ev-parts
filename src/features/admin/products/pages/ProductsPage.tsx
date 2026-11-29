import { Package, Plus } from 'lucide-react'
import { Link } from 'react-router'
import { paths } from '@/app/router/paths'
import { categoryLabels } from '@/features/catalog/catalog.constants'
import { PRODUCT_CATEGORIES, type ProductCategory } from '@/features/catalog/types/catalog.types'
import { EmptyState } from '@/shared/components/EmptyState'
import { ErrorState } from '@/shared/components/ErrorState'
import { FilterSelect } from '@/shared/components/FilterSelect'
import { PageHeader } from '@/shared/components/PageHeader'
import { PaginationBar } from '@/shared/components/PaginationBar'
import { SearchInput } from '@/shared/components/SearchInput'
import { Button } from '@/shared/components/ui/button'
import { useTableParams } from '@/shared/hooks/useTableParams'
import { ProductsTable } from '../components/ProductsTable'
import { productStatusLabels } from '../products.constants'
import { useAdminProducts } from '../hooks/useAdminProducts'
import { PRODUCT_STATUSES, type ProductStatus } from '../types/product-admin.types'

const FILTERS = ['status', 'category'] as const
const DEFAULT_SORT = { field: 'updatedAt', dir: 'desc' } as const

export function ProductsPage() {
  const params = useTableParams(FILTERS, DEFAULT_SORT)
  const { data, isPending, isError, error, refetch, isPlaceholderData } = useAdminProducts(params.apiParams)

  return (
    <div className="space-y-4">
      <PageHeader
        title="Products"
        description="Parts and accessories: listings, pricing and stock."
        className="pb-2"
        actions={
          <Button asChild>
            <Link to={paths.admin.productCreate}>
              <Plus data-icon="inline-start" /> New product
            </Link>
          </Button>
        }
      />
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
        <SearchInput value={params.q} onCommit={(q) => params.update({ q })} placeholder="Name, brand or SKU" label="Search products" className="sm:max-w-xs" />
        <FilterSelect
          label="Status"
          allLabel="All statuses"
          value={params.filters.status as ProductStatus | undefined}
          options={PRODUCT_STATUSES.map((s) => ({ value: s, label: productStatusLabels[s] }))}
          onChange={(status) => params.update({ status })}
        />
        <FilterSelect
          label="Category"
          allLabel="All categories"
          value={params.filters.category as ProductCategory | undefined}
          options={PRODUCT_CATEGORIES.map((c) => ({ value: c, label: categoryLabels[c] }))}
          onChange={(category) => params.update({ category })}
        />
      </div>
      {isError ? (
        <ErrorState title="Couldn’t load products" error={error} onRetry={() => refetch()} />
      ) : (
        <>
          <ProductsTable
            products={data?.items ?? []}
            isLoading={isPending}
            isRefreshing={isPlaceholderData}
            sort={params.sort}
            onSortChange={(sort) => params.update({ sort })}
            empty={<EmptyState icon={Package} title="No products match" description="Try a different search or filter." className="m-4 border-none" />}
          />
          {data && (
            <div className="flex flex-col items-center justify-between gap-2 sm:flex-row">
              <p className="text-sm text-muted-foreground">{data.total} products</p>
              <PaginationBar page={data.page} pageSize={data.pageSize} total={data.total} onPageChange={(page) => params.update({ page })} />
            </div>
          )}
        </>
      )}
    </div>
  )
}
