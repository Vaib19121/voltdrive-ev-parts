import { AlertTriangle } from 'lucide-react'
import { Skeleton } from '@/shared/components/ui/skeleton'
import { formatTimeIST } from '@/shared/lib/datetime'
import { cn } from '@/shared/lib/utils'
import type { SlotsResponse } from '../types/appointment.types'

interface TimeSlotPickerProps {
  data: SlotsResponse | undefined
  isLoading: boolean
  value: string | undefined
  onChange: (start: string) => void
}

const hourIST = (iso: string) => Number(new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Kolkata', hour: '2-digit', hour12: false }).format(new Date(iso)))

export function TimeSlotPicker({ data, isLoading, value, onChange }: TimeSlotPickerProps) {
  if (isLoading) {
    return (
      <div className="grid grid-cols-3 gap-2 sm:grid-cols-4" aria-busy="true" aria-label="Loading time slots">
        {Array.from({ length: 8 }, (_, i) => (
          <Skeleton key={i} className="h-9 rounded-lg" />
        ))}
      </div>
    )
  }
  if (!data) return <p className="text-sm text-muted-foreground">Pick a date to see available times.</p>
  if (data.closedReason) return <p className="text-sm text-muted-foreground">{data.closedReason}</p>

  const open = data.slots.filter((s) => s.available).length
  if (!open) {
    return (
      <p className="flex items-center gap-2 text-sm text-muted-foreground">
        <AlertTriangle className="size-4" aria-hidden /> Fully booked on this day. Try another date.
      </p>
    )
  }

  const groups = [
    { label: 'Morning', slots: data.slots.filter((s) => hourIST(s.start) < 12) },
    { label: 'Afternoon', slots: data.slots.filter((s) => hourIST(s.start) >= 12 && hourIST(s.start) < 16) },
    { label: 'Evening', slots: data.slots.filter((s) => hourIST(s.start) >= 16) },
  ].filter((g) => g.slots.length)

  return (
    <div className="space-y-4">
      <p className="text-xs text-muted-foreground">
        {open} of {data.slots.length} start times available · times in IST
      </p>
      {groups.map((group) => (
        <div key={group.label} className="space-y-2">
          <h3 className="text-xs font-medium tracking-wide text-muted-foreground uppercase">{group.label}</h3>
          <div role="radiogroup" aria-label={`${group.label} times`} className="grid grid-cols-3 gap-2 sm:grid-cols-4">
            {group.slots.map((slot) => {
              const selected = value === slot.start
              return (
                <button
                  key={slot.start}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  disabled={!slot.available}
                  onClick={() => onChange(slot.start)}
                  className={cn(
                    'h-9 rounded-lg border text-sm tabular-nums transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/50',
                    'hover:border-primary hover:bg-primary/5',
                    selected && 'border-primary bg-primary text-primary-foreground hover:bg-primary',
                    !slot.available && 'cursor-not-allowed border-dashed text-muted-foreground/60 line-through hover:border-border hover:bg-transparent',
                  )}
                >
                  <span className="sr-only">{slot.available ? '' : 'Unavailable: '}</span>
                  {formatTimeIST(slot.start)}
                </button>
              )
            })}
          </div>
        </div>
      ))}
    </div>
  )
}
