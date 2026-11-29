import { type RowData, useTable } from '@tanstack/react-table'
import { ArrowDown, ArrowUp, ArrowUpDown } from 'lucide-react'
import type { ReactNode } from 'react'
import { Skeleton } from '@/shared/components/ui/skeleton'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/shared/components/ui/table'
import { cn } from '@/shared/lib/utils'
import { type DataTableColumnMeta, type DataTableColumns, dataTableFeatures, type SortState } from './data-table.features'

interface DataTableProps<TData extends RowData> {
  /** Must be stable (module scope or memoised). */
  columns: DataTableColumns<TData>
  data: TData[]
  getRowId: (row: TData) => string
  caption: string
  isLoading?: boolean
  /** Previous page shown while the next loads. */
  isRefreshing?: boolean
  sort?: SortState
  onSortChange?: (sort: SortState) => void
  empty?: ReactNode
  skeletonRows?: number
}

const hideClass: Record<NonNullable<DataTableColumnMeta['hideBelow']>, string> = {
  sm: 'hidden sm:table-cell',
  md: 'hidden md:table-cell',
  lg: 'hidden lg:table-cell',
}

function metaClass(meta: DataTableColumnMeta | undefined) {
  return cn(meta?.align === 'right' && 'text-right', meta?.hideBelow && hideClass[meta.hideBelow], meta?.className)
}

export function DataTable<TData extends RowData>({
  columns,
  data,
  getRowId,
  caption,
  isLoading,
  isRefreshing,
  sort,
  onSortChange,
  empty,
  skeletonRows = 8,
}: DataTableProps<TData>) {
  const table = useTable({ features: dataTableFeatures, columns, data, getRowId })

  return (
    <div className="overflow-hidden rounded-xl border">
      <Table aria-busy={isLoading || isRefreshing} className={cn('transition-opacity', isRefreshing && 'opacity-60')}>
        <caption className="sr-only">{caption}</caption>
        <TableHeader className="bg-muted/40">
          {table.getHeaderGroups().map((group) => (
            <TableRow key={group.id} className="hover:bg-transparent">
              {group.headers.map((header) => {
                const meta = header.column.columnDef.meta as DataTableColumnMeta | undefined
                const sortKey = meta?.sortKey
                const active = sortKey && sort?.field === sortKey ? sort.dir : undefined
                const content = header.isPlaceholder ? null : <table.FlexRender header={header} />
                return (
                  <TableHead
                    key={header.id}
                    className={metaClass(meta)}
                    aria-sort={active ? (active === 'asc' ? 'ascending' : 'descending') : undefined}
                  >
                    {sortKey && onSortChange ? (
                      <button
                        type="button"
                        className={cn(
                          '-mx-1 inline-flex items-center gap-1 rounded px-1 hover:text-foreground',
                          meta?.align === 'right' && 'flex-row-reverse',
                          active && 'text-foreground',
                        )}
                        onClick={() =>
                          onSortChange({ field: sortKey, dir: active === 'desc' ? 'asc' : 'desc' })
                        }
                      >
                        {content}
                        {active === 'asc' ? (
                          <ArrowUp className="size-3.5" aria-hidden />
                        ) : active === 'desc' ? (
                          <ArrowDown className="size-3.5" aria-hidden />
                        ) : (
                          <ArrowUpDown className="size-3.5 opacity-40" aria-hidden />
                        )}
                      </button>
                    ) : (
                      content
                    )}
                  </TableHead>
                )
              })}
            </TableRow>
          ))}
        </TableHeader>
        <TableBody>
          {isLoading ? (
            Array.from({ length: skeletonRows }, (_, i) => (
              <TableRow key={i}>
                {table.getAllLeafColumns().map((column) => (
                  <TableCell key={column.id} className={metaClass(column.columnDef.meta as DataTableColumnMeta | undefined)}>
                    <Skeleton className="h-4 w-full max-w-32" />
                  </TableCell>
                ))}
              </TableRow>
            ))
          ) : table.getRowModel().rows.length === 0 ? (
            <TableRow className="hover:bg-transparent">
              <TableCell colSpan={columns.length} className="p-0">
                {empty}
              </TableCell>
            </TableRow>
          ) : (
            table.getRowModel().rows.map((row) => (
              <TableRow key={row.id}>
                {row.getAllCells().map((cell) => (
                  <TableCell key={cell.id} className={metaClass(cell.column.columnDef.meta as DataTableColumnMeta | undefined)}>
                    <table.FlexRender cell={cell} />
                  </TableCell>
                ))}
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
    </div>
  )
}
