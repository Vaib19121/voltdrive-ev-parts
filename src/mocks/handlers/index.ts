import { accountHandlers } from './account.handlers'
import { adminAppointmentsHandlers } from './admin-appointments.handlers'
import { adminDashboardHandlers } from './admin-dashboard.handlers'
import { adminOrdersHandlers } from './admin-orders.handlers'
import { adminProductsHandlers } from './admin-products.handlers'
import { adminUsersHandlers } from './admin-users.handlers'
import { authHandlers } from './auth.handlers'
import { cartHandlers } from './cart.handlers'
import { catalogHandlers } from './catalog.handlers'
import { chatHandlers } from './chat.handlers'
import { ordersHandlers } from './orders.handlers'
import { serviceHandlers } from './service.handlers'

export const handlers = [
  ...authHandlers,
  ...catalogHandlers,
  ...cartHandlers,
  ...ordersHandlers,
  ...accountHandlers,
  ...adminDashboardHandlers,
  ...adminUsersHandlers,
  ...adminProductsHandlers,
  ...adminOrdersHandlers,
  ...serviceHandlers,
  ...adminAppointmentsHandlers,
  ...chatHandlers,
]
