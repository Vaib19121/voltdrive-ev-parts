import { Car, MapPin, Phone } from 'lucide-react'
import { useState } from 'react'
import { ConfirmDialog } from '@/shared/components/ConfirmDialog'
import { Button } from '@/shared/components/ui/button'
import { useNow } from '@/shared/hooks/useNow'
import { formatDayIST, formatTimeIST } from '@/shared/lib/datetime'
import { cn } from '@/shared/lib/utils'
import { useCancelAppointment } from '../hooks/useAppointments'
import { CHANGE_CUTOFF_HOURS, UPCOMING_STATUSES } from '../service-booking.constants'
import type { Appointment } from '../types/appointment.types'
import { AppointmentStatusBadge } from './AppointmentStatusBadge'
import { RescheduleDialog } from './RescheduleDialog'

const dayParts = (iso: string) => {
  const parts = new Intl.DateTimeFormat('en-IN', { timeZone: 'Asia/Kolkata', day: 'numeric', month: 'short', weekday: 'short' }).formatToParts(new Date(iso))
  const get = (type: string) => parts.find((p) => p.type === type)?.value ?? ''
  return { day: get('day'), month: get('month'), weekday: get('weekday') }
}

export function AppointmentCard({ appointment }: { appointment: Appointment }) {
  const [confirmCancel, setConfirmCancel] = useState(false)
  const cancel = useCancelAppointment()
  const { day, month, weekday } = dayParts(appointment.start)
  const now = useNow()
  const upcoming = UPCOMING_STATUSES.includes(appointment.status) && Date.parse(appointment.end) > now

  return (
    <li className={cn('flex gap-4 rounded-xl border bg-card p-4', !upcoming && 'bg-muted/30')}>
      <div className="flex w-16 shrink-0 flex-col items-center justify-center rounded-lg bg-primary/10 py-2 text-primary" aria-hidden>
        <span className="text-xs uppercase">{weekday}</span>
        <span className="font-heading text-2xl leading-none font-bold">{day}</span>
        <span className="text-xs uppercase">{month}</span>
      </div>
      <div className="min-w-0 flex-1 space-y-2">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <h3 className="font-medium">{appointment.serviceType.name}</h3>
            <p className="text-sm text-muted-foreground">
              <span className="sr-only">{formatDayIST(appointment.start)}, </span>
              {formatTimeIST(appointment.start)}–{formatTimeIST(appointment.end)} IST · {appointment.reference}
            </p>
          </div>
          <AppointmentStatusBadge status={appointment.status} />
        </div>
        <ul className="space-y-1 text-sm text-muted-foreground">
          <li className="flex items-center gap-2">
            <Car className="size-4 shrink-0" aria-hidden /> {appointment.vehicle.label}
            {appointment.vehicle.registration && ` · ${appointment.vehicle.registration}`}
          </li>
          <li className="flex items-center gap-2">
            <MapPin className="size-4 shrink-0" aria-hidden /> {appointment.center.name}, {appointment.center.city}
          </li>
        </ul>
        {upcoming &&
          (appointment.canChange ? (
            <div className="flex flex-wrap gap-2 pt-1">
              <RescheduleDialog appointment={appointment} />
              <Button variant="ghost" size="sm" className="text-destructive" onClick={() => setConfirmCancel(true)}>
                Cancel
              </Button>
            </div>
          ) : (
            <p className="flex items-center gap-2 text-xs text-muted-foreground">
              <Phone className="size-3.5" aria-hidden /> Within {CHANGE_CUTOFF_HOURS} hours of the slot — call {appointment.center.phone} to make changes.
            </p>
          ))}
      </div>
      <ConfirmDialog
        open={confirmCancel}
        onOpenChange={setConfirmCancel}
        destructive
        title={`Cancel ${appointment.reference}?`}
        description={`${appointment.serviceType.name} on ${formatDayIST(appointment.start)} at ${formatTimeIST(appointment.start)}. The slot will be released.`}
        confirmLabel="Cancel appointment"
        cancelLabel="Keep it"
        isPending={cancel.isPending}
        onConfirm={() => cancel.mutate(appointment.id, { onSettled: () => setConfirmCancel(false) })}
      />
    </li>
  )
}
