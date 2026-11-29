import { GitCompareArrows, Heart } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/shared/components/ui/button'
import { cn } from '@/shared/lib/utils'
import { MAX_COMPARE, useShortlistStore } from '../store/shortlist.store'

export function FavoriteButton({ productId, productName, className }: { productId: string; productName: string; className?: string }) {
  const active = useShortlistStore((s) => s.favorites.includes(productId))
  const toggle = useShortlistStore((s) => s.toggleFavorite)
  return (
    <Button
      type="button"
      variant="secondary"
      size="icon-sm"
      aria-pressed={active}
      aria-label={active ? `Remove ${productName} from favourites` : `Save ${productName} to favourites`}
      title={active ? 'Saved' : 'Save'}
      onClick={() => toggle(productId)}
      className={cn('rounded-full bg-background/90 shadow-sm backdrop-blur', className)}
    >
      <Heart className={cn(active && 'fill-red-500 text-red-500')} />
    </Button>
  )
}

export function CompareButton({ productId, productName, className }: { productId: string; productName: string; className?: string }) {
  const active = useShortlistStore((s) => s.compare.includes(productId))
  const toggle = useShortlistStore((s) => s.toggleCompare)
  return (
    <Button
      type="button"
      variant="secondary"
      size="icon-sm"
      aria-pressed={active}
      aria-label={active ? `Remove ${productName} from comparison` : `Add ${productName} to comparison`}
      title={active ? 'Comparing' : 'Compare'}
      onClick={() => {
        if (!toggle(productId)) toast.info(`You can compare up to ${MAX_COMPARE} products. Remove one first.`)
      }}
      className={cn('rounded-full bg-background/90 shadow-sm backdrop-blur', active && 'text-primary ring-2 ring-primary', className)}
    >
      <GitCompareArrows />
    </Button>
  )
}
