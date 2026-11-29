import { Minus, Plus } from 'lucide-react'
import { Button } from '@/shared/components/ui/button'
import { cn } from '@/shared/lib/utils'

interface QuantityStepperProps {
  value: number
  onChange: (value: number) => void
  max: number
  /** Item name, for the group's accessible label. */
  label: string
  className?: string
}

export function QuantityStepper({ value, onChange, max, label, className }: QuantityStepperProps) {
  return (
    <div className={cn('flex h-11 shrink-0 items-center rounded-lg border', className)} role="group" aria-label={`Quantity for ${label}`}>
      <Button type="button" variant="ghost" size="icon" aria-label="Decrease quantity" disabled={value <= 1} onClick={() => onChange(value - 1)}>
        <Minus />
      </Button>
      <span className="w-8 text-center tabular-nums" aria-live="polite">
        {value}
      </span>
      <Button type="button" variant="ghost" size="icon" aria-label="Increase quantity" disabled={value >= max} onClick={() => onChange(value + 1)}>
        <Plus />
      </Button>
    </div>
  )
}
