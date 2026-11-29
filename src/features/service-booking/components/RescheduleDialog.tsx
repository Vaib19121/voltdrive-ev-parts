import { useState } from 'react'
import { Button } from '@/shared/components/ui/button'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/shared/components/ui/dialog'
import { getErrorMessage } from '@/shared/lib/api-client'
import { formatLongDayIST, formatTimeIST } from '@/shared/lib/datetime'
import { isSlotTaken, useRescheduleAppointment } from '../hooks/useAppointments'
import { useAvailableSlots } from '../hooks/useAvailableSlots'
import { useServiceCenters } from '../hooks/useServiceCenters'
import type { Appointment } from '../types/appointment.types'
import { AppointmentCalendar } from './AppointmentCalendar'
import { TimeSlotPicker } from './TimeSlotPicker'

export function RescheduleDialog({ appointment }: { appointment: Appointment }) {
  const [open, setOpen] = useState(false)
  const [date, setDate] = useState<string>()
  const [start, setStart] = useState<string>()
  const { data: centers } = useServiceCenters()
  const center = centers?.find((c) => c.id === appointment.center.id)
  const slots = useAvailableSlots(open ? appointment.center.id : undefined, appointment.serviceType.id, date)
  const reschedule = useRescheduleAppointment()

  const close = () => {
    setOpen(false)
    setDate(undefined)
    setStart(undefined)
    reschedule.reset()
  }

  return (
    <Dialog open={open} onOpenChange={(next) => (next ? setOpen(true) : close())}>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm">
          Reschedule
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle>Reschedule {appointment.reference}</DialogTitle>
          <DialogDescription>
            {appointment.serviceType.name} at {appointment.center.name}. Currently {formatLongDayIST(appointment.start)},{' '}
            {formatTimeIST(appointment.start)}.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-6 md:grid-cols-[auto_1fr]">
          <AppointmentCalendar
            value={date}
            onChange={(d) => {
              setDate(d)
              setStart(undefined)
            }}
            closedWeekdays={center?.closedWeekdays ?? []}
          />
          <div className="min-w-0">
            <TimeSlotPicker data={slots.data} isLoading={slots.isFetching && !slots.data} value={start} onChange={setStart} />
          </div>
        </div>
        {reschedule.isError && (
          <p role="alert" className="text-sm text-destructive">
            {isSlotTaken(reschedule.error) ? 'That slot was just taken. Availability has been refreshed — pick another time.' : getErrorMessage(reschedule.error)}
          </p>
        )}
        <DialogFooter>
          <Button variant="ghost" onClick={close}>
            Keep current time
          </Button>
          <Button
            disabled={!start || reschedule.isPending}
            onClick={() =>
              start &&
              reschedule.mutate(
                { id: appointment.id, start },
                {
                  onSuccess: close,
                  onError: (error) => isSlotTaken(error) && setStart(undefined),
                },
              )
            }
          >
            {reschedule.isPending ? 'Saving…' : 'Move appointment'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
