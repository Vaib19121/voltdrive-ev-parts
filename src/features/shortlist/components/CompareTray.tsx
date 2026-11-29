import { GitCompareArrows, X } from 'lucide-react'
import { Link, useLocation } from 'react-router'
import { paths } from '@/app/router/paths'
import { Button } from '@/shared/components/ui/button'
import { MAX_COMPARE, useShortlistStore } from '../store/shortlist.store'

/** Floating reminder of the compare selection, so shoppers can keep browsing and compare when ready. */
export function CompareTray() {
  const compare = useShortlistStore((s) => s.compare)
  const clear = useShortlistStore((s) => s.clearCompare)
  const { pathname } = useLocation()
  if (!compare.length || pathname === paths.compare) return null

  return (
    <div role="region" aria-label="Compare selection" className="fixed bottom-4 left-1/2 z-40 flex -translate-x-1/2 items-center gap-2 rounded-full border bg-background/95 py-1.5 pr-1.5 pl-4 shadow-lg backdrop-blur">
      <GitCompareArrows className="size-4 text-primary" aria-hidden />
      <span className="text-sm whitespace-nowrap">
        {compare.length} of {MAX_COMPARE} selected
      </span>
      {compare.length < 2 ? (
        <Button size="sm" className="rounded-full" disabled title="Pick at least 2 products">
          Compare
        </Button>
      ) : (
        <Button asChild size="sm" className="rounded-full">
          <Link to={paths.compare}>Compare</Link>
        </Button>
      )}
      <Button variant="ghost" size="icon-sm" className="rounded-full" aria-label="Clear compare selection" onClick={clear}>
        <X />
      </Button>
    </div>
  )
}
