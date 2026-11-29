import { Loader2 } from 'lucide-react'
import { cn } from '@/shared/lib/utils'

interface LoadingStateProps {
  label?: string
  className?: string
  /** Fill the viewport — used while the session bootstraps. */
  fullScreen?: boolean
}

export function LoadingState({ label = 'Loading…', className, fullScreen }: LoadingStateProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={cn(
        'flex flex-col items-center justify-center gap-3 py-16 text-muted-foreground',
        fullScreen && 'min-h-svh',
        className,
      )}
    >
      <Loader2 className="size-6 animate-spin text-primary" aria-hidden />
      <span className="text-sm">{label}</span>
    </div>
  )
}
