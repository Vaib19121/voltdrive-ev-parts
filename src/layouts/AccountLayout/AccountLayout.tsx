import { CalendarClock, Package, UserRound } from 'lucide-react'
import { NavLink, Outlet } from 'react-router'
import { paths } from '@/app/router/paths'
import { cn } from '@/shared/lib/utils'

const accountNav = [
  { label: 'Profile', to: paths.account.root, icon: UserRound, end: true },
  { label: 'Orders', to: paths.account.orders, icon: Package, end: false },
  { label: 'Appointments', to: paths.account.appointments, icon: CalendarClock, end: false },
]

export function AccountLayout() {
  return (
    <div className="mx-auto grid max-w-7xl gap-8 px-4 py-8 sm:px-6 md:grid-cols-[220px_1fr]">
      <aside>
        <nav aria-label="Account">
          <ul className="flex gap-1 overflow-x-auto md:flex-col">
            {accountNav.map(({ label, to, icon: Icon, end }) => (
              <li key={to}>
                <NavLink
                  to={to}
                  end={end}
                  className={({ isActive }) =>
                    cn(
                      'flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium whitespace-nowrap text-muted-foreground transition-colors hover:bg-muted hover:text-foreground',
                      isActive && 'bg-muted text-foreground',
                    )
                  }
                >
                  <Icon className="size-4" aria-hidden />
                  {label}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>
      </aside>
      <section className="min-w-0">
        <Outlet />
      </section>
    </div>
  )
}
