import { Link, useLocation } from 'react-router'
import { paths } from '@/app/router/paths'
import { cn } from '@/shared/lib/utils'

const storeNavItems = [
  { label: 'All products', to: paths.products },
  { label: 'Chargers', to: `${paths.products}?category=chargers` },
  { label: 'Batteries', to: `${paths.products}?category=batteries` },
  { label: 'Spare parts', to: `${paths.products}?category=spare-parts` },
  { label: 'Offers', to: `${paths.products}?onSale=true` },
  { label: 'Book a fitting', to: paths.serviceBook },
]

/** Active when the path matches and the link's own query params (category / onSale) match the current URL. */
function isActive(to: string, pathname: string, search: string) {
  const target = new URL(to, 'http://x')
  if (target.pathname !== pathname) return false
  const current = new URLSearchParams(search)
  if (target.search) return [...target.searchParams].every(([key, value]) => current.get(key) === value)
  // "All products": active only without a category or offer filter.
  return !current.get('category') && !current.get('onSale')
}

interface StoreNavigationProps {
  orientation?: 'horizontal' | 'vertical'
  onNavigate?: () => void
}

export function StoreNavigation({ orientation = 'horizontal', onNavigate }: StoreNavigationProps) {
  const { pathname, search } = useLocation()
  return (
    <nav aria-label="Main">
      <ul className={cn('flex gap-1', orientation === 'vertical' && 'flex-col')}>
        {storeNavItems.map((item) => {
          const active = isActive(item.to, pathname, search)
          return (
            <li key={item.to}>
              <Link
                to={item.to}
                onClick={onNavigate}
                aria-current={active ? 'page' : undefined}
                className={cn(
                  'block rounded-lg px-3 py-2 text-sm font-medium whitespace-nowrap text-muted-foreground transition-colors hover:bg-muted hover:text-foreground',
                  active && 'text-foreground',
                  active && orientation === 'vertical' && 'bg-muted',
                )}
              >
                {item.label}
              </Link>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
