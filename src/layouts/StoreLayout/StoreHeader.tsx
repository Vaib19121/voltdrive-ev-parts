import { GitCompareArrows, Heart, Menu, ShoppingCart } from 'lucide-react'
import { type ReactNode, useState } from 'react'
import { Link } from 'react-router'
import { paths } from '@/app/router/paths'
import { useCart } from '@/features/cart/hooks/useCart'
import { UserMenu } from '@/features/auth/components/UserMenu'
import { useShortlistStore } from '@/features/shortlist/store/shortlist.store'
import { useAuth } from '@/features/auth/hooks/useAuth'
import { Logo } from '@/shared/components/Logo'
import { ThemeToggle } from '@/shared/components/ThemeToggle'
import { Button } from '@/shared/components/ui/button'
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/shared/components/ui/sheet'
import { Skeleton } from '@/shared/components/ui/skeleton'
import { StoreNavigation } from './StoreNavigation'

export function StoreHeader() {
  const { isAuthenticated, isLoading } = useAuth()
  const [mobileOpen, setMobileOpen] = useState(false)
  const { data: cart } = useCart()
  const cartCount = isAuthenticated ? (cart?.itemCount ?? 0) : 0
  const favoriteCount = useShortlistStore((s) => s.favorites.length)
  const compareCount = useShortlistStore((s) => s.compare.length)

  return (
    <header className="sticky top-0 z-40 border-b bg-background/85 backdrop-blur supports-[backdrop-filter]:bg-background/70">
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-4 px-4 sm:px-6">
        <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
          <SheetTrigger asChild>
            <Button variant="ghost" size="icon" className="lg:hidden" aria-label="Open menu">
              <Menu />
            </Button>
          </SheetTrigger>
          <SheetContent side="left" className="w-72">
            <SheetHeader>
              <SheetTitle asChild>
                <div>
                  <Logo />
                </div>
              </SheetTitle>
            </SheetHeader>
            <div className="px-4">
              <StoreNavigation orientation="vertical" onNavigate={() => setMobileOpen(false)} />
            </div>
          </SheetContent>
        </Sheet>

        <Logo />
        <div className="hidden lg:block">
          <StoreNavigation />
        </div>

        <div className="ml-auto flex items-center gap-1">
          <ThemeToggle />
          <CountLink to={paths.favorites} label="Favourites" count={favoriteCount} icon={<Heart />} className="hidden sm:inline-flex" />
          <CountLink to={paths.compare} label="Compare" count={compareCount} icon={<GitCompareArrows />} className="hidden sm:inline-flex" />
          <Button
            asChild
            variant="ghost"
            size="icon"
            className="relative"
            aria-label={cartCount ? `Cart, ${cartCount} ${cartCount === 1 ? 'item' : 'items'}` : 'Cart'}
          >
            <Link to={paths.cart}>
              <ShoppingCart />
              {cartCount > 0 && (
                <span
                  aria-hidden
                  className="absolute -top-0.5 -right-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[10px] font-semibold text-primary-foreground"
                >
                  {cartCount}
                </span>
              )}
            </Link>
          </Button>
          {isLoading ? (
            <Skeleton className="size-8 rounded-full" />
          ) : isAuthenticated ? (
            <UserMenu />
          ) : (
            <div className="flex items-center gap-1 pl-1">
              <Button asChild variant="ghost" className="hidden sm:inline-flex">
                <Link to={paths.login}>Sign in</Link>
              </Button>
              <Button asChild>
                <Link to={paths.register}>Sign up</Link>
              </Button>
            </div>
          )}
        </div>
      </div>
    </header>
  )
}

function CountLink({ to, label, count, icon, className }: { to: string; label: string; count: number; icon: ReactNode; className?: string }) {
  return (
    <Button asChild variant="ghost" size="icon" className={`relative ${className ?? ''}`} aria-label={count ? `${label}, ${count}` : label}>
      <Link to={to}>
        {icon}
        {count > 0 && (
          <span aria-hidden className="absolute -top-0.5 -right-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[10px] font-semibold text-primary-foreground">
            {count}
          </span>
        )}
      </Link>
    </Button>
  )
}
