import { NavLink, useLocation } from 'react-router'
import { adminSectionList } from '@/app/config/admin-nav'
import { paths } from '@/app/router/paths'
import { useAuth } from '@/features/auth/hooks/useAuth'
import { Logo } from '@/shared/components/Logo'
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
  useSidebar,
} from '@/shared/components/ui/sidebar'

export function AdminSidebar() {
  const { user } = useAuth()
  const { pathname } = useLocation()
  const { isMobile, setOpenMobile } = useSidebar()

  // Hide links the user can't open. RoleRoute still guards the routes themselves.
  const sections = adminSectionList.filter((section) => user && section.roles.includes(user.role))

  const isActive = (path: string) =>
    path === paths.admin.root ? pathname === path : pathname === path || pathname.startsWith(`${path}/`)

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader className="h-14 justify-center px-3 group-data-[collapsible=icon]:px-2">
        <Logo to={paths.admin.root} className="[&>span:last-child]:group-data-[collapsible=icon]:hidden" />
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Manage</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {sections.map(({ key, label, path, icon: Icon }) => (
                <SidebarMenuItem key={key}>
                  <SidebarMenuButton asChild isActive={isActive(path)} tooltip={label}>
                    <NavLink to={path} end={path === paths.admin.root} onClick={() => isMobile && setOpenMobile(false)}>
                      <Icon />
                      <span>{label}</span>
                    </NavLink>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>
      <SidebarRail />
    </Sidebar>
  )
}
