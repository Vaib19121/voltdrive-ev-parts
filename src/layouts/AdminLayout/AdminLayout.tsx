import { Outlet, ScrollRestoration } from 'react-router'
import { NavigationProgress } from '@/shared/components/NavigationProgress'
import { SidebarInset, SidebarProvider } from '@/shared/components/ui/sidebar'
import { AdminHeader } from './AdminHeader'
import { AdminSidebar } from './AdminSidebar'

export function AdminLayout() {
  return (
    <SidebarProvider>
      <NavigationProgress />
      <AdminSidebar />
      <SidebarInset>
        <AdminHeader />
        <div className="flex-1 p-4 sm:p-6">
          <Outlet />
        </div>
      </SidebarInset>
      <ScrollRestoration />
    </SidebarProvider>
  )
}
