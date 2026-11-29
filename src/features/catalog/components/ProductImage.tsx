import type { LucideIcon } from 'lucide-react'
import { cn } from '@/shared/lib/utils'

interface ProductImageProps {
  icon: LucideIcon
  tint: string
  /** Accessible name; pass "" when the image is decorative (e.g. next to the product name). */
  title: string
  className?: string
  iconClassName?: string
}

/** Illustrated placeholder: a tinted panel with a product-type icon (the demo has no product photos). */
export function ProductImage({ icon: Icon, tint, title, className, iconClassName }: ProductImageProps) {
  return (
    <div
      role={title ? 'img' : undefined}
      aria-label={title || undefined}
      aria-hidden={title ? undefined : true}
      className={cn('flex aspect-[4/3] items-center justify-center overflow-hidden rounded-xl', className)}
      style={{ backgroundImage: `radial-gradient(circle at 30% 25%, ${tint}33, ${tint}12 60%, transparent)` }}
    >
      <Icon className={cn('size-1/3 drop-shadow-sm', iconClassName)} style={{ color: tint }} strokeWidth={1.4} />
    </div>
  )
}
