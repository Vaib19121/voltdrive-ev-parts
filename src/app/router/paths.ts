/** Single source of truth for every URL in the app. */
export const paths = {
  home: '/',
  products: '/products',
  productDetails: (productId: string) => `/products/${productId}`,

  login: '/login',
  register: '/register',
  forgotPassword: '/forgot-password',

  cart: '/cart',
  checkout: '/checkout',
  serviceBook: '/service/book',
  favorites: '/favorites',
  compare: '/compare',

  account: {
    root: '/account',
    orders: '/account/orders',
    orderDetails: (orderId: string) => `/account/orders/${orderId}`,
    appointments: '/account/appointments',
  },

  admin: {
    root: '/admin',
    users: '/admin/users',
    userDetails: (userId: string) => `/admin/users/${userId}`,
    products: '/admin/products',
    productCreate: '/admin/products/new',
    productEdit: (productId: string) => `/admin/products/${productId}/edit`,
    orders: '/admin/orders',
    orderDetails: (orderId: string) => `/admin/orders/${orderId}`,
    appointments: '/admin/appointments',
    analytics: '/admin/analytics',
    settings: '/admin/settings',
  },
} as const
