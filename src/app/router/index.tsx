import type { ComponentType } from 'react'
import { createBrowserRouter, type RouteObject } from 'react-router'
import { type AdminSection, adminSections } from '@/app/config/admin-nav'
import { STAFF_ROLES } from '@/app/config/constants'
import { AccountPage } from '@/features/account/pages/AccountPage'
import { ForgotPasswordPage } from '@/features/auth/pages/ForgotPasswordPage'
import { LoginPage } from '@/features/auth/pages/LoginPage'
import { RegisterPage } from '@/features/auth/pages/RegisterPage'
import { CartPage } from '@/features/cart/pages/CartPage'
import { CatalogPage } from '@/features/catalog/pages/CatalogPage'
import { CheckoutPage } from '@/features/checkout/pages/CheckoutPage'
import { HomePage } from '@/features/home/pages/HomePage'
import { MyOrdersPage } from '@/features/orders/pages/MyOrdersPage'
import { OrderDetailsPage } from '@/features/orders/pages/OrderDetailsPage'
import { ProductDetailsPage } from '@/features/product-details/pages/ProductDetailsPage'
import { BookServicePage } from '@/features/service-booking/pages/BookServicePage'
import { MyAppointmentsPage } from '@/features/service-booking/pages/MyAppointmentsPage'
import { ComparePage } from '@/features/shortlist/pages/ComparePage'
import { FavoritesPage } from '@/features/shortlist/pages/FavoritesPage'
import { AccountLayout } from '@/layouts/AccountLayout/AccountLayout'
import { AdminLayout } from '@/layouts/AdminLayout/AdminLayout'
import { StoreLayout } from '@/layouts/StoreLayout/StoreLayout'
import { LoadingState } from '@/shared/components/LoadingState'
import { NotFoundPage } from '@/shared/components/NotFoundPage'
import { RouteErrorBoundary } from '@/shared/components/RouteErrorBoundary'
import { AdminIndexGate } from './AdminIndexGate'
import { GuestRoute } from './GuestRoute'
import { ProtectedRoute } from './ProtectedRoute'
import type { RouteHandle } from './route-handle'
import { RoleRoute } from './RoleRoute'

/** Code-split a page that uses a named export: `lazyPage(() => import('...'), 'UsersPage')`. */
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
          { index: true, element: <HomePage /> },
          { path: 'products', element: <CatalogPage /> },
          { path: 'products/:productId', element: <ProductDetailsPage /> },
          { path: 'favorites', element: <FavoritesPage /> },
          { path: 'compare', element: <ComparePage /> },
          {
            element: <GuestRoute />,
            children: [
              { path: 'login', element: <LoginPage /> },
              { path: 'register', element: <RegisterPage /> },
              { path: 'forgot-password', element: <ForgotPasswordPage /> },
            ],
          },
          {
            element: <ProtectedRoute />,
            children: [
              { path: 'cart', element: <CartPage /> },
              { path: 'checkout', element: <CheckoutPage /> },
              { path: 'service/book', element: <BookServicePage /> },
              {
                path: 'account',
                element: <AccountLayout />,
                children: [
                  { index: true, element: <AccountPage /> },
                  { path: 'orders', element: <MyOrdersPage /> },
                  { path: 'orders/:orderId', element: <OrderDetailsPage /> },
                  { path: 'appointments', element: <MyAppointmentsPage /> },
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
            children: [{ element: <AdminLayout />, handle: crumb('Admin'), children: adminRoutes }],
          },
        ],
      },
    ],
  },
])
