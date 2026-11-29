import { ChevronLeft, ChevronRight } from 'lucide-react'
import { Button } from '@/shared/components/ui/button'
import { cn } from '@/shared/lib/utils'

interface ScrollButtonsProps {
  label: string
  canPrev: boolean
  canNext: boolean
  onScroll: (direction: 1 | -1) => void
  className?: string
}

/** Previous/next buttons for a horizontal row; disabled at either end. */
export function ScrollButtons({ label, canPrev, canNext, onScroll, className }: ScrollButtonsProps) {
  return (
    <div className={cn('flex gap-1', className)}>
      <Button variant="outline" size="icon-sm" className="rounded-full" aria-label={`Scroll ${label} left`} disabled={!canPrev} onClick={() => onScroll(-1)}>
        <ChevronLeft />
      </Button>
      <Button variant="outline" size="icon-sm" className="rounded-full" aria-label={`Scroll ${label} right`} disabled={!canNext} onClick={() => onScroll(1)}>
        <ChevronRight />
      </Button>
    </div>
  )
}
