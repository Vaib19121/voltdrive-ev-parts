import { ShoppingCart } from 'lucide-react'
import { fulfillmentStatusLabels, paymentStatusLabels } from '@/features/orders/orders.constants'
import { FULFILLMENT_STATUSES, PAYMENT_STATUSES } from '@/features/orders/types/order.types'
import { EmptyState } from '@/shared/components/EmptyState'
import { ErrorState } from '@/shared/components/ErrorState'
import { FilterSelect } from '@/shared/components/FilterSelect'
import { PageHeader } from '@/shared/components/PageHeader'
import { PaginationBar } from '@/shared/components/PaginationBar'
import { SearchInput } from '@/shared/components/SearchInput'
import { Input } from '@/shared/components/ui/input'
import { useTableParams } from '@/shared/hooks/useTableParams'
import { OrdersTable } from '../components/OrdersTable'
import { useAdminOrders } from '../hooks/useAdminOrders'

const FILTERS = ['paymentStatus', 'fulfillmentStatus', 'from', 'to'] as const
const DEFAULT_SORT = { field: 'createdAt', dir: 'desc' } as const

export function OrdersPage() {
  const params = useTableParams(FILTERS, DEFAULT_SORT)
  const { data, isPending, isError, error, refetch, isPlaceholderData } = useAdminOrders(params.apiParams)
  const { filters } = params

  return (
    <div className="space-y-4">
      <PageHeader title="Orders" description="Search orders and move them through fulfilment." className="pb-2" />
      <div className="flex flex-col gap-2 lg:flex-row lg:flex-wrap lg:items-center">
        <SearchInput
          value={params.q}
          onCommit={(q) => params.update({ q })}
          placeholder="Order number, customer name or email"
          label="Search orders"
          className="lg:max-w-xs"
        />
        <FilterSelect
          label="Payment status"
          allLabel="All payments"
          value={filters.paymentStatus as (typeof PAYMENT_STATUSES)[number] | undefined}
          options={PAYMENT_STATUSES.map((s) => ({ value: s, label: paymentStatusLabels[s] }))}
          onChange={(paymentStatus) => params.update({ paymentStatus })}
        />
        <FilterSelect
          label="Fulfilment status"
          allLabel="All fulfilment"
          value={filters.fulfillmentStatus as (typeof FULFILLMENT_STATUSES)[number] | undefined}
          options={FULFILLMENT_STATUSES.map((s) => ({ value: s, label: fulfillmentStatusLabels[s] }))}
          onChange={(fulfillmentStatus) => params.update({ fulfillmentStatus })}
        />
        <div className="flex items-center gap-2">
          <Input
            type="date"
            aria-label="Placed from"
            value={filters.from ?? ''}
            max={filters.to}
            onChange={(e) => params.update({ from: e.target.value || undefined })}
            className="w-full sm:w-40"
          />
          <span className="text-sm text-muted-foreground">to</span>
          <Input
            type="date"
            aria-label="Placed to"
            value={filters.to ?? ''}
            min={filters.from}
            onChange={(e) => params.update({ to: e.target.value || undefined })}
            className="w-full sm:w-40"
          />
        </div>
      </div>

      {isError ? (
        <ErrorState title="Couldn’t load orders" error={error} onRetry={() => refetch()} />
      ) : (
        <>
          <OrdersTable
            orders={data?.items ?? []}
            isLoading={isPending}
            isRefreshing={isPlaceholderData}
            sort={params.sort}
            onSortChange={(sort) => params.update({ sort })}
            empty={<EmptyState icon={ShoppingCart} title="No orders match" description="Try a different search or filter." className="m-4 border-none" />}
          />
          {data && (
            <div className="flex flex-col items-center justify-between gap-2 sm:flex-row">
              <p className="text-sm text-muted-foreground">{data.total} orders</p>
              <PaginationBar page={data.page} pageSize={data.pageSize} total={data.total} onPageChange={(page) => params.update({ page })} />
            </div>
          )}
        </>
      )}
    </div>
  )
}
