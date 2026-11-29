import { type ColumnDef, createColumnHelper, type RowData, tableFeatures } from '@tanstack/react-table'

export interface DataTableColumnMeta {
  /** Server sort field. When set, the header becomes a sort button. */
  sortKey?: string
  align?: 'left' | 'right'
  /** Hide below this breakpoint to keep tables usable on small screens. */
  hideBelow?: 'sm' | 'md' | 'lg'
  className?: string
}

/**
 * Core-only feature set: the table is a column/render model. Sorting, filtering
 * and pagination are server-side (URL state → query → API), so no client row
 * processing features are registered.
 */
export const dataTableFeatures = tableFeatures({ columnMeta: {} as DataTableColumnMeta })

// Columns in one table have different value types, so the value parameter must be `any` here.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type DataTableColumns<TData extends RowData> = ColumnDef<typeof dataTableFeatures, TData, any>[]

export const createDataTableColumns = <TData extends RowData>() => createColumnHelper<typeof dataTableFeatures, TData>()

export interface SortState {
  field: string
  dir: 'asc' | 'desc'
}
