export const APP_NAME = 'VoltDrive'
export const APP_TAGLINE = 'EV parts, chargers and accessories, delivered.'

/** Placeholder contact details for the demo brand. */
export const SUPPORT = {
  phone: '+91 80 4110 2200',
  phoneHref: 'tel:+918041102200',
  email: 'support@voltdrive.dev',
  hours: 'Mon–Sat, 9 am–7 pm',
}

export const ROLES = {
  customer: 'customer',
  admin: 'admin',
  serviceStaff: 'service_staff',
  analyst: 'analyst',
} as const

export type Role = (typeof ROLES)[keyof typeof ROLES]

/** Roles allowed into any part of the admin panel. */
export const STAFF_ROLES: Role[] = [ROLES.admin, ROLES.serviceStaff, ROLES.analyst]
