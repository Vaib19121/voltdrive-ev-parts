import { Badge } from '@/shared/components/ui/badge'
import { cn } from '@/shared/lib/utils'
import { appointmentStatusLabels } from '../service-booking.constants'
import type { AppointmentStatus } from '../types/appointment.types'

const styles: Record<AppointmentStatus, string> = {
  booked: 'bg-sky-500/15 text-sky-700 dark:text-sky-300',
  confirmed: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300',
  in_progress: 'bg-violet-500/15 text-violet-700 dark:text-violet-300',
  completed: 'bg-muted text-foreground',
  cancelled: 'bg-muted text-muted-foreground line-through',
  no_show: 'bg-amber-500/15 text-amber-800 dark:text-amber-300',
}

export function AppointmentStatusBadge({ status }: { status: AppointmentStatus }) {
  return (
    <Badge variant="secondary" className={cn(styles[status])}>
      {appointmentStatusLabels[status]}
    </Badge>
  )
}
