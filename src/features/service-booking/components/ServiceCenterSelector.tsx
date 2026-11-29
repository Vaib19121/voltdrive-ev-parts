import { MapPin } from 'lucide-react'
import { Skeleton } from '@/shared/components/ui/skeleton'
import type { ServiceCenter, ServiceType } from '../types/appointment.types'
import { OptionCard } from './OptionCard'

const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']

interface ServiceCenterSelectorProps {
  centers: ServiceCenter[] | undefined
  serviceType: ServiceType | undefined
  value: string | undefined
  onChange: (id: string) => void
}

export function ServiceCenterSelector({ centers, serviceType, value, onChange }: ServiceCenterSelectorProps) {
  if (!centers) return <Skeleton className="h-40 rounded-xl" />
  return (
    <div role="radiogroup" aria-label="Service centre" className="grid gap-3 sm:grid-cols-2">
      {centers.map((center) => {
        const offers = !serviceType || center.serviceTypeIds.includes(serviceType.id)
        return (
          <OptionCard key={center.id} selected={value === center.id} disabled={!offers} onSelect={() => onChange(center.id)}>
            <MapPin className="mt-0.5 size-5 shrink-0 text-muted-foreground" aria-hidden />
            <span className="min-w-0 space-y-0.5">
              <span className="block font-medium">{center.city}</span>
              <span className="block text-sm">{center.name.replace('VoltDrive Service — ', '')}</span>
              <span className="block text-xs text-muted-foreground">{center.address}</span>
              <span className="block text-xs text-muted-foreground">
                {center.opensAt}–{center.closesAt} · Closed {center.closedWeekdays.map((d) => WEEKDAYS[d]).join(', ')}
              </span>
              {!offers && serviceType && <span className="block text-xs font-medium text-destructive">Doesn’t offer {serviceType.name}</span>}
            </span>
          </OptionCard>
        )
      })}
    </div>
  )
}
