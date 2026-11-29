import { Clock } from 'lucide-react'
import { Skeleton } from '@/shared/components/ui/skeleton'
import { formatCurrency } from '@/shared/lib/formatters'
import { formatDuration } from '../service-booking.constants'
import type { ServiceType, VehicleClass } from '../types/appointment.types'
import { OptionCard } from './OptionCard'

interface ServiceTypeSelectorProps {
  types: ServiceType[] | undefined
  vehicleClass: VehicleClass | undefined
  value: string | undefined
  onChange: (id: string) => void
}

export function ServiceTypeSelector({ types, vehicleClass, value, onChange }: ServiceTypeSelectorProps) {
  if (!types) return <Skeleton className="h-40 rounded-xl" />
  const visible = types.filter((t) => t.appliesTo === 'all' || t.appliesTo === vehicleClass)
  return (
    <div role="radiogroup" aria-label="Service" className="grid gap-3 sm:grid-cols-2">
      {visible.map((type) => (
        <OptionCard key={type.id} selected={value === type.id} onSelect={() => onChange(type.id)}>
          <span className="min-w-0 flex-1 space-y-1">
            <span className="flex items-start justify-between gap-2">
              <span className="font-medium">{type.name}</span>
              <span className="shrink-0 text-sm font-medium">
                {type.priceFrom === 0 ? 'Free' : `from ${formatCurrency(type.priceFrom, type.currency)}`}
              </span>
            </span>
            <span className="block text-xs text-muted-foreground">{type.description}</span>
            <span className="flex items-center gap-1 text-xs text-muted-foreground">
              <Clock className="size-3" aria-hidden /> About {formatDuration(type.durationMinutes)}
            </span>
          </span>
        </OptionCard>
      ))}
    </div>
  )
}
