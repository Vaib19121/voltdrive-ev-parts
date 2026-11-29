import type { ReactNode } from 'react'
import { cn } from '@/shared/lib/utils'

interface OptionCardProps {
  selected: boolean
  disabled?: boolean
  onSelect: () => void
  children: ReactNode
  className?: string
}

/** Large selectable card used inside a role="radiogroup". */
export function OptionCard({ selected, disabled, onSelect, children, className }: OptionCardProps) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={selected}
      disabled={disabled}
      onClick={onSelect}
      className={cn(
        'flex w-full items-start gap-3 rounded-xl border bg-card p-4 text-left transition-colors outline-none hover:bg-muted/50 focus-visible:ring-3 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:bg-card',
        selected && 'border-primary bg-primary/5 hover:bg-primary/5',
        className,
      )}
    >
      {children}
    </button>
  )
}
