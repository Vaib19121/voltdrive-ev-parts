import {
  BarChart3,
  CalendarClock,
  LayoutDashboard,
  type LucideIcon,
  Package,
  Settings,
  ShoppingCart,
  Users,
} from 'lucide-react'
import { paths } from '@/app/router/paths'
import { ROLES, type Role } from './constants'

export interface AdminSection {
  key: string
  label: string
  path: string
  icon: LucideIcon
  /** Roles that may open this section. Backend must enforce the same rule. */
  roles: Role[]
}

const { admin, serviceStaff, analyst } = ROLES

/**
 * Shared by the router (RoleRoute guards) and AdminSidebar (link visibility),
 * so access rules can't drift apart.
 */
export const adminSections = {
  dashboard: { key: 'dashboard', label: 'Dashboard', path: paths.admin.root, icon: LayoutDashboard, roles: [admin] },
  users: { key: 'users', label: 'Users', path: paths.admin.users, icon: Users, roles: [admin] },
  products: { key: 'products', label: 'Products', path: paths.admin.products, icon: Package, roles: [admin] },
  orders: { key: 'orders', label: 'Orders', path: paths.admin.orders, icon: ShoppingCart, roles: [admin] },
  appointments: {
    key: 'appointments',
    label: 'Appointments',
    path: paths.admin.appointments,
    icon: CalendarClock,
    roles: [admin, serviceStaff],
  },
  analytics: { key: 'analytics', label: 'Analytics', path: paths.admin.analytics, icon: BarChart3, roles: [admin, analyst] },
  settings: { key: 'settings', label: 'Settings', path: paths.admin.settings, icon: Settings, roles: [admin] },
} satisfies Record<string, AdminSection>

export const adminSectionList: AdminSection[] = Object.values(adminSections)

/** First admin section a staff member is allowed to see (their admin "home"). */
export function getDefaultAdminPath(role: Role) {
  return adminSectionList.find((s) => s.roles.includes(role))?.path ?? paths.home
}
