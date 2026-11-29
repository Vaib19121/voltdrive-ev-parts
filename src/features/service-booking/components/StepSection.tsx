import { Check } from 'lucide-react'
import type { ReactNode } from 'react'
import { cn } from '@/shared/lib/utils'

interface StepSectionProps {
  step: number
  title: string
  done?: boolean
  disabled?: boolean
  hint?: string
  children: ReactNode
}

/** One step of the single-page booking flow. Later steps stay visible but inert until earlier ones are done. */
export function StepSection({ step, title, done, disabled, hint, children }: StepSectionProps) {
  return (
    <section aria-labelledby={`step-${step}`} aria-disabled={disabled} className={cn('space-y-4', disabled && 'pointer-events-none opacity-50')} inert={disabled}>
      <div className="flex items-center gap-3">
        <span
          className={cn(
            'flex size-7 shrink-0 items-center justify-center rounded-full text-sm font-semibold',
            done ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground',
          )}
          aria-hidden
        >
          {done ? <Check className="size-4" /> : step}
        </span>
        <div>
          <h2 id={`step-${step}`} className="font-heading text-lg font-semibold">
            {title}
          </h2>
          {hint && <p className="text-sm text-muted-foreground">{hint}</p>}
        </div>
      </div>
      <div className="sm:pl-10">{children}</div>
    </section>
  )
}
