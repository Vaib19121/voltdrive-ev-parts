import type { ReactNode } from 'react'
import { Link } from 'react-router'
import { paths } from '@/app/router/paths'
import { DataTable } from '@/shared/components/DataTable/DataTable'
import { createDataTableColumns, type SortState } from '@/shared/components/DataTable/data-table.features'
import { Avatar, AvatarFallback } from '@/shared/components/ui/avatar'
import { Badge } from '@/shared/components/ui/badge'
import { formatCurrency, formatDate, getInitials } from '@/shared/lib/formatters'
import { cn } from '@/shared/lib/utils'
import type { AdminUser } from '../types/user-admin.types'
import { roleLabels, userStatusLabels } from '../users.constants'

const col = createDataTableColumns<AdminUser>()

const columns = col.columns([
  col.accessor('name', {
    header: 'User',
    meta: { sortKey: 'name' },
    cell: ({ row }) => (
      <div className="flex items-center gap-3">
        <Avatar className="size-8">
          <AvatarFallback className="text-xs">{getInitials(row.original.name)}</AvatarFallback>
        </Avatar>
        <div className="min-w-0">
          <Link to={paths.admin.userDetails(row.original.id)} className="block truncate font-medium hover:underline">
            {row.original.name}
          </Link>
          <p className="truncate text-xs text-muted-foreground">{row.original.email}</p>
        </div>
      </div>
    ),
  }),
  col.accessor('role', {
    header: 'Role',
    meta: { hideBelow: 'sm' },
    cell: ({ getValue }) => (
      <Badge variant={getValue() === 'customer' ? 'outline' : 'secondary'}>{roleLabels[getValue()]}</Badge>
    ),
  }),
  col.accessor('status', {
    header: 'Status',
    cell: ({ getValue }) => (
      <span className={cn('inline-flex items-center gap-1.5 text-sm', getValue() === 'inactive' && 'text-muted-foreground')}>
        <span className={cn('size-1.5 rounded-full', getValue() === 'active' ? 'bg-emerald-500' : 'bg-muted-foreground')} aria-hidden />
        {userStatusLabels[getValue()]}
      </span>
    ),
  }),
  col.accessor('orderCount', { header: 'Orders', meta: { sortKey: 'orderCount', align: 'right', hideBelow: 'md' } }),
  col.accessor('totalSpent', {
    header: 'Spent',
    meta: { sortKey: 'totalSpent', align: 'right', hideBelow: 'md' },
    cell: ({ getValue }) => <span className="tabular-nums">{formatCurrency(getValue())}</span>,
  }),
  col.accessor('createdAt', {
    header: 'Joined',
    meta: { sortKey: 'createdAt', align: 'right', hideBelow: 'lg' },
    cell: ({ getValue }) => <span className="text-muted-foreground">{formatDate(getValue())}</span>,
  }),
])

interface UsersTableProps {
  users: AdminUser[]
  isLoading?: boolean
  isRefreshing?: boolean
  sort?: SortState
  onSortChange?: (sort: SortState) => void
  empty?: ReactNode
}

export function UsersTable({ users, ...props }: UsersTableProps) {
  return <DataTable columns={columns} data={users} getRowId={(u) => u.id} caption="Users" {...props} />
}
