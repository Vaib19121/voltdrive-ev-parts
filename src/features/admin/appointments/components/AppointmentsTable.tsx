import type { ReactNode } from 'react'
import { AppointmentStatusBadge } from '@/features/service-booking/components/AppointmentStatusBadge'
import { DataTable } from '@/shared/components/DataTable/DataTable'
import { createDataTableColumns, type SortState } from '@/shared/components/DataTable/data-table.features'
import { formatDayIST, formatTimeIST } from '@/shared/lib/datetime'
import type { AdminAppointment } from '../admin-appointment.types'
import { AppointmentStatusDialog } from './AppointmentStatusDialog'

const col = createDataTableColumns<AdminAppointment>()

const columns = col.columns([
  col.accessor('start', {
    header: 'When (IST)',
    meta: { sortKey: 'start' },
    cell: ({ row }) => (
      <div className="whitespace-nowrap">
        <p className="font-medium">{formatDayIST(row.original.start)}</p>
        <p className="text-xs text-muted-foreground">
          {formatTimeIST(row.original.start)}–{formatTimeIST(row.original.end)}
        </p>
      </div>
    ),
  }),
  col.display({
    id: 'customer',
    header: 'Customer & vehicle',
    cell: ({ row }) => (
      <div className="min-w-0">
        <p className="truncate font-medium">{row.original.customer.name}</p>
        <p className="truncate text-xs text-muted-foreground">
          {row.original.vehicle.label}
          {row.original.vehicle.registration && ` · ${row.original.vehicle.registration}`}
        </p>
      </div>
    ),
  }),
  col.display({
    id: 'service',
    header: 'Service',
    meta: { hideBelow: 'md' },
    cell: ({ row }) => (
      <div>
        <p>{row.original.serviceType.name}</p>
        <p className="text-xs text-muted-foreground">{row.original.reference}</p>
      </div>
    ),
  }),
  col.display({ id: 'center', header: 'Centre', meta: { hideBelow: 'lg' }, cell: ({ row }) => row.original.center.city }),
  col.accessor('status', { header: 'Status', cell: ({ getValue }) => <AppointmentStatusBadge status={getValue()} /> }),
  col.display({ id: 'actions', header: () => <span className="sr-only">Actions</span>, meta: { align: 'right' }, cell: ({ row }) => <AppointmentStatusDialog appointment={row.original} /> }),
])

interface AppointmentsTableProps {
  appointments: AdminAppointment[]
  isLoading?: boolean
  isRefreshing?: boolean
  sort?: SortState
  onSortChange?: (sort: SortState) => void
  empty?: ReactNode
}

export function AppointmentsTable({ appointments, ...props }: AppointmentsTableProps) {
  return <DataTable columns={columns} data={appointments} getRowId={(a) => a.id} caption="Service appointments" {...props} />
}
