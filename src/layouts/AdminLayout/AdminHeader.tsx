import { UserMenu } from '@/features/auth/components/UserMenu'
import { ThemeToggle } from '@/shared/components/ThemeToggle'
import { Separator } from '@/shared/components/ui/separator'
import { SidebarTrigger } from '@/shared/components/ui/sidebar'
import { AdminBreadcrumbs } from './AdminBreadcrumbs'

export function AdminHeader() {
  return (
    <header className="sticky top-0 z-30 flex h-14 shrink-0 items-center gap-2 border-b bg-background/85 px-4 backdrop-blur">
      <SidebarTrigger className="-ml-1" />
      <Separator orientation="vertical" className="mr-2 data-[orientation=vertical]:h-4" />
      <div className="min-w-0 flex-1">
        <AdminBreadcrumbs />
      </div>
      <ThemeToggle />
      <UserMenu context="admin" />
    </header>
  )
}
