import { CalendarClock, LayoutDashboard, LogOut, Package, Store, UserRound } from 'lucide-react'
import { Link } from 'react-router'
import { getDefaultAdminPath } from '@/app/config/admin-nav'
import { paths } from '@/app/router/paths'
import { Avatar, AvatarFallback } from '@/shared/components/ui/avatar'
import { Button } from '@/shared/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/shared/components/ui/dropdown-menu'
import { getInitials } from '@/shared/lib/formatters'
import { useAuth, useLogout } from '../hooks/useAuth'

const roleLabels = {
  customer: 'Customer',
  admin: 'Administrator',
  service_staff: 'Service staff',
  analyst: 'Analyst',
} as const

/** Signed-in user's avatar menu. `context` decides whether to offer "Admin panel" or "Back to store". */
export function UserMenu({ context = 'store' }: { context?: 'store' | 'admin' }) {
  const { user, isStaff } = useAuth()
  const logout = useLogout()
  if (!user) return null

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" className="rounded-full" aria-label="Open account menu">
          <Avatar className="size-8">
            <AvatarFallback className="bg-primary/15 text-xs font-medium text-primary">
              {getInitials(user.name)}
            </AvatarFallback>
          </Avatar>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-60">
        <DropdownMenuLabel className="font-normal">
          <p className="truncate font-medium text-foreground">{user.name}</p>
          <p className="truncate text-xs text-muted-foreground">{user.email}</p>
          <p className="mt-1 text-xs text-primary">{roleLabels[user.role]}</p>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuGroup>
          {context === 'admin' ? (
            <DropdownMenuItem asChild>
              <Link to={paths.home}>
                <Store /> Back to store
              </Link>
            </DropdownMenuItem>
          ) : (
            <>
              <DropdownMenuItem asChild>
                <Link to={paths.account.root}>
                  <UserRound /> My account
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <Link to={paths.account.orders}>
                  <Package /> My orders
                </Link>
              </DropdownMenuItem>
              <DropdownMenuItem asChild>
                <Link to={paths.account.appointments}>
                  <CalendarClock /> My appointments
                </Link>
              </DropdownMenuItem>
              {isStaff && (
                <DropdownMenuItem asChild>
                  <Link to={getDefaultAdminPath(user.role)}>
                    <LayoutDashboard /> Admin panel
                  </Link>
                </DropdownMenuItem>
              )}
            </>
          )}
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        <DropdownMenuItem variant="destructive" disabled={logout.isPending} onSelect={() => logout.mutate()}>
          <LogOut /> {logout.isPending ? 'Signing out…' : 'Sign out'}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
