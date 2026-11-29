import type { ReactNode } from 'react'
import { Link } from 'react-router'
import { paths } from '@/app/router/paths'
import { OrderStatus } from '@/features/orders/components/OrderStatus'
import { DataTable } from '@/shared/components/DataTable/DataTable'
import { createDataTableColumns, type SortState } from '@/shared/components/DataTable/data-table.features'
import { formatCurrency, formatDateTime } from '@/shared/lib/formatters'
import type { AdminOrderSummary } from '../types/admin-order.types'

const col = createDataTableColumns<AdminOrderSummary>()

const orderColumns = col.columns([
  col.accessor('id', {
    header: 'Order',
    meta: { sortKey: 'id' },
    cell: ({ row }) => (
      <Link to={paths.admin.orderDetails(row.original.id)} className="font-medium text-primary hover:underline">
        {row.original.id}
      </Link>
    ),
  }),
  col.accessor('createdAt', {
    header: 'Placed',
    meta: { sortKey: 'createdAt', hideBelow: 'md' },
    cell: ({ getValue }) => <span className="whitespace-nowrap text-muted-foreground">{formatDateTime(getValue())}</span>,
  }),
  col.display({
    id: 'customer',
    header: 'Customer',
    cell: ({ row }) => (
      <div className="min-w-0">
        <p className="truncate font-medium">{row.original.customer.name}</p>
        <p className="truncate text-xs text-muted-foreground">{row.original.customer.email}</p>
      </div>
    ),
  }),
  col.accessor('firstItemName', {
    header: 'Items',
    meta: { hideBelow: 'lg' },
    cell: ({ row }) => (
      <span className="text-muted-foreground">
        {row.original.firstItemName}
        {row.original.itemCount > 1 && ` ×${row.original.itemCount}`}
      </span>
    ),
  }),
  col.display({
    id: 'status',
    header: 'Status',
    cell: ({ row }) => (
      <OrderStatus paymentStatus={row.original.paymentStatus} fulfillmentStatus={row.original.fulfillmentStatus} alwaysShowFulfillment />
    ),
  }),
  col.display({
    id: 'total',
    header: 'Total',
    meta: { sortKey: 'total', align: 'right' },
    cell: ({ row }) => <span className="tabular-nums">{formatCurrency(row.original.pricing.total, row.original.pricing.currency)}</span>,
  }),
])

interface OrdersTableProps {
  orders: AdminOrderSummary[]
  isLoading?: boolean
  isRefreshing?: boolean
  sort?: SortState
  onSortChange?: (sort: SortState) => void
  empty?: ReactNode
  skeletonRows?: number
}

export function OrdersTable({ orders, ...props }: OrdersTableProps) {
  return <DataTable columns={orderColumns} data={orders} getRowId={(o) => o.id} caption="Orders" {...props} />
}
