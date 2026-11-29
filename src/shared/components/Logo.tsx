import { Zap } from 'lucide-react'
import { Link } from 'react-router'
import { APP_NAME } from '@/app/config/constants'
import { paths } from '@/app/router/paths'
import { cn } from '@/shared/lib/utils'

export function Logo({ className, to = paths.home }: { className?: string; to?: string }) {
  return (
    <Link to={to} className={cn('flex items-center gap-2 font-heading text-lg font-semibold', className)}>
      <span className="flex size-7 items-center justify-center rounded-lg bg-primary text-primary-foreground">
        <Zap className="size-4" aria-hidden />
      </span>
      {APP_NAME}
    </Link>
  )
}
