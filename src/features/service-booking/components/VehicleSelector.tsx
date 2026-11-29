import { Bike, CarFront } from 'lucide-react'
import type { VehicleClass } from '../types/appointment.types'
import { OptionCard } from './OptionCard'

interface VehicleSelectorProps {
  value: VehicleClass | null
  onChange: (vehicleClass: VehicleClass) => void
}

const options = [
  { value: 'car', icon: CarFront, label: 'Electric car', hint: 'Any make or model' },
  { value: 'two_wheeler', icon: Bike, label: 'Electric scooter or motorcycle', hint: 'Electric two-wheelers only' },
] as const

/** Vehicle type decides which services are offered. Make and model are entered in the details step. */
export function VehicleSelector({ value, onChange }: VehicleSelectorProps) {
  return (
    <div role="radiogroup" aria-label="Vehicle type" className="grid gap-3 sm:grid-cols-2">
      {options.map(({ value: option, icon: Icon, label, hint }) => (
        <OptionCard key={option} selected={value === option} onSelect={() => onChange(option)}>
          <Icon className="mt-0.5 size-5 text-muted-foreground" aria-hidden />
          <span>
            <span className="block font-medium">{label}</span>
            <span className="block text-xs text-muted-foreground">{hint}</span>
          </span>
        </OptionCard>
      ))}
    </div>
  )
}
