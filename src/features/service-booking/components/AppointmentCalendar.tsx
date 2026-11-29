import { addDays } from 'date-fns'
import { Calendar } from '@/shared/components/ui/calendar'
import { pickerDateToString, stringToPickerDate, toISTDate } from '@/shared/lib/datetime'
import { BOOKING_WINDOW_DAYS } from '../service-booking.constants'

interface AppointmentCalendarProps {
  value: string | undefined
  onChange: (date: string) => void
  closedWeekdays: number[]
}

/** Dates are IST calendar days; past days, days beyond the booking window and closed weekdays are disabled. */
export function AppointmentCalendar({ value, onChange, closedWeekdays }: AppointmentCalendarProps) {
  const today = stringToPickerDate(toISTDate(new Date()))
  const last = addDays(today, BOOKING_WINDOW_DAYS)
  return (
    <Calendar
      mode="single"
      selected={value ? stringToPickerDate(value) : undefined}
      onSelect={(date) => date && onChange(pickerDateToString(date))}
      disabled={[{ before: today }, { after: last }, { dayOfWeek: closedWeekdays }]}
      startMonth={today}
      endMonth={last}
      weekStartsOn={1}
      className="rounded-xl border bg-card p-3"
    />
  )
}
