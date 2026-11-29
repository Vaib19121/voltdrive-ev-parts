import { z } from 'zod'
import { PAYMENT_METHODS } from '@/features/orders/types/order.types'
import { INDIAN_STATES } from '../checkout.constants'

export const addressSchema = z.object({
  fullName: z.string().trim().min(2, 'Enter the recipient’s full name.').max(80),
  phone: z
    .string()
    .trim()
    .regex(/^(\+91[\s-]?)?[6-9]\d{4}[\s-]?\d{5}$/, 'Enter a valid Indian mobile number.'),
  line1: z.string().trim().min(3, 'Enter house / flat and street.').max(120),
  line2: z.string().trim().max(120).optional().or(z.literal('')),
  city: z.string().trim().min(2, 'Enter a city.').max(60),
  state: z.enum(INDIAN_STATES, { error: 'Select a state.' }),
  pincode: z.string().trim().regex(/^[1-9]\d{5}$/, 'Enter a 6-digit PIN code.'),
})

export const checkoutSchema = z.object({
  shippingAddress: addressSchema,
  paymentMethod: z.enum(PAYMENT_METHODS, { error: 'Choose a payment method.' }),
})

export type CheckoutFormValues = z.infer<typeof checkoutSchema>
