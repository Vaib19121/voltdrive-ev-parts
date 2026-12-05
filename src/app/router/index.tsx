import type { ComponentType } from 'react'
import { createBrowserRouter, type RouteObject } from 'react-router'
import { type AdminSection, adminSections } from '@/app/config/admin-nav'
import { STAFF_ROLES } from '@/app/config/constants'
import { StoreLayout } from '@/layouts/StoreLayout/StoreLayout'
import { LoadingState } from '@/shared/components/LoadingState'
import { NotFoundPage } from '@/shared/components/NotFoundPage'
import { RouteErrorBoundary } from '@/shared/components/RouteErrorBoundary'
import { AdminIndexGate } from './AdminIndexGate'
import { GuestRoute } from './GuestRoute'
import { ProtectedRoute } from './ProtectedRoute'
import type { RouteHandle } from './route-handle'
import { RoleRoute } from './RoleRoute'

/**
 * Code-split a route component that uses a named export: `lazyPage(() => import('...'), 'UsersPage')`.
 * Every page and the account/admin layouts load this way, so the entry chunk holds only the store shell.
 */
function lazyPage<M extends Record<string, unknown>>(loader: () => Promise<M>, exportName: keyof M & string) {
  return async () => ({ Component: (await loader())[exportName] as ComponentType })
}

/** Wraps admin routes in the section's role guard, using the same roles as the sidebar. */
function adminSection(section: AdminSection, children: RouteObject[]): RouteObject {
  return { element: <RoleRoute allow={section.roles} />, children }
}

const crumb = (label: RouteHandle['crumb']): RouteHandle => ({ crumb: label })

const adminRoutes: RouteObject[] = [
  {
    element: <AdminIndexGate />,
    children: [
      adminSection(adminSections.dashboard, [
        {
          index: true,
          handle: crumb('Dashboard'),
          lazy: lazyPage(() => import('@/features/admin/dashboard/pages/DashboardPage'), 'DashboardPage'),
        },
      ]),
    ],
  },
  adminSection(adminSections.users, [
    {
      path: 'users',
      handle: crumb('Users'),
      children: [
        { index: true, lazy: lazyPage(() => import('@/features/admin/users/pages/UsersPage'), 'UsersPage') },
        {
          path: ':userId',
          handle: crumb('User details'),
          lazy: lazyPage(() => import('@/features/admin/users/pages/UserDetailsPage'), 'UserDetailsPage'),
        },
      ],
    },
  ]),
  adminSection(adminSections.products, [
    {
      path: 'products',
      handle: crumb('Products'),
      children: [
        { index: true, lazy: lazyPage(() => import('@/features/admin/products/pages/ProductsPage'), 'ProductsPage') },
        {
          path: 'new',
          handle: crumb('New product'),
          lazy: lazyPage(() => import('@/features/admin/products/pages/CreateProductPage'), 'CreateProductPage'),
        },
        {
          path: ':productId/edit',
          handle: crumb('Edit product'),
          lazy: lazyPage(() => import('@/features/admin/products/pages/EditProductPage'), 'EditProductPage'),
        },
      ],
    },
  ]),
  adminSection(adminSections.orders, [
    {
      path: 'orders',
      handle: crumb('Orders'),
      children: [
        { index: true, lazy: lazyPage(() => import('@/features/admin/orders/pages/OrdersPage'), 'OrdersPage') },
        {
          path: ':orderId',
          handle: crumb((params) => `Order ${params.orderId}`),
          lazy: lazyPage(() => import('@/features/admin/orders/pages/OrderDetailsPage'), 'OrderDetailsPage'),
        },
      ],
    },
  ]),
  adminSection(adminSections.appointments, [
    {
      path: 'appointments',
      handle: crumb('Appointments'),
      lazy: lazyPage(() => import('@/features/admin/appointments/pages/AppointmentsPage'), 'AppointmentsPage'),
    },
  ]),
  adminSection(adminSections.analytics, [
    {
      path: 'analytics',
      handle: crumb('Analytics'),
      lazy: lazyPage(() => import('@/features/admin/analytics/pages/AnalyticsPage'), 'AnalyticsPage'),
    },
  ]),
  adminSection(adminSections.settings, [
    {
      path: 'settings',
      handle: crumb('Settings'),
      lazy: lazyPage(() => import('@/features/admin/settings/pages/SettingsPage'), 'SettingsPage'),
    },
  ]),
]

export const router = createBrowserRouter([
  {
    id: 'root',
    errorElement: <RouteErrorBoundary />,
    HydrateFallback: () => <LoadingState fullScreen />,
    children: [
      {
        element: <StoreLayout />,
        children: [
          { index: true, lazy: lazyPage(() => import('@/features/home/pages/HomePage'), 'HomePage') },
          { path: 'products', lazy: lazyPage(() => import('@/features/catalog/pages/CatalogPage'), 'CatalogPage') },
          {
            path: 'products/:productId',
            lazy: lazyPage(() => import('@/features/product-details/pages/ProductDetailsPage'), 'ProductDetailsPage'),
          },
          { path: 'favorites', lazy: lazyPage(() => import('@/features/shortlist/pages/FavoritesPage'), 'FavoritesPage') },
          { path: 'compare', lazy: lazyPage(() => import('@/features/shortlist/pages/ComparePage'), 'ComparePage') },
          {
            element: <GuestRoute />,
            children: [
              { path: 'login', lazy: lazyPage(() => import('@/features/auth/pages/LoginPage'), 'LoginPage') },
              { path: 'register', lazy: lazyPage(() => import('@/features/auth/pages/RegisterPage'), 'RegisterPage') },
              {
                path: 'forgot-password',
                lazy: lazyPage(() => import('@/features/auth/pages/ForgotPasswordPage'), 'ForgotPasswordPage'),
              },
            ],
          },
          {
            element: <ProtectedRoute />,
            children: [
              { path: 'cart', lazy: lazyPage(() => import('@/features/cart/pages/CartPage'), 'CartPage') },
              { path: 'checkout', lazy: lazyPage(() => import('@/features/checkout/pages/CheckoutPage'), 'CheckoutPage') },
              {
                path: 'service/book',
                lazy: lazyPage(() => import('@/features/service-booking/pages/BookServicePage'), 'BookServicePage'),
              },
              {
                path: 'account',
                lazy: lazyPage(() => import('@/layouts/AccountLayout/AccountLayout'), 'AccountLayout'),
                children: [
                  { index: true, lazy: lazyPage(() => import('@/features/account/pages/AccountPage'), 'AccountPage') },
                  { path: 'orders', lazy: lazyPage(() => import('@/features/orders/pages/MyOrdersPage'), 'MyOrdersPage') },
                  {
                    path: 'orders/:orderId',
                    lazy: lazyPage(() => import('@/features/orders/pages/OrderDetailsPage'), 'OrderDetailsPage'),
                  },
                  {
                    path: 'appointments',
                    lazy: lazyPage(() => import('@/features/service-booking/pages/MyAppointmentsPage'), 'MyAppointmentsPage'),
                  },
                ],
              },
            ],
          },
          { path: '*', element: <NotFoundPage /> },
        ],
      },
      {
        path: 'admin',
        element: <ProtectedRoute />,
        children: [
          {
            element: <RoleRoute allow={STAFF_ROLES} />,
            children: [
              {
                lazy: lazyPage(() => import('@/layouts/AdminLayout/AdminLayout'), 'AdminLayout'),
                handle: crumb('Admin'),
                children: adminRoutes,
              },
            ],
          },
        ],
      },
    ],
  },
])
