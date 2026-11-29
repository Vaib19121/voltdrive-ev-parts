import { Badge } from '@/shared/components/ui/badge'
import { cn } from '@/shared/lib/utils'
import { availabilityLabels } from '../catalog.constants'
import type { Availability } from '../types/catalog.types'

const styles: Record<Availability, string> = {
  in_stock: 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300',
  pre_order: 'bg-sky-500/15 text-sky-700 dark:text-sky-300',
  out_of_stock: 'bg-muted text-muted-foreground',
}

export function AvailabilityBadge({ availability, className }: { availability: Availability; className?: string }) {
  return (
    <Badge variant="secondary" className={cn(styles[availability], className)}>
      {availabilityLabels[availability]}
    </Badge>
  )
}
