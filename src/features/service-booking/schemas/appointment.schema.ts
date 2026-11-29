import { z } from 'zod'

const registration = z
  .string()
  .trim()
  .regex(/^[A-Za-z]{2}[\s-]?\d{1,2}[\s-]?[A-Za-z]{0,3}[\s-]?\d{1,4}$/, 'Use a registration like MH 12 AB 1234.')

/** Booking details step. Selections (vehicle type, service, centre, slot) are validated as they're made. */
export const bookingDetailsSchema = z.object({
  vehicleLabel: z.string().trim().min(2, 'Enter the make and model.').max(60),
  registration: registration.or(z.literal('')).refine((v) => v !== '', 'Enter the registration number.'),
  contactPhone: z
    .string()
    .trim()
    .regex(/^(\+91[\s-]?)?[6-9]\d{4}[\s-]?\d{5}$/, 'Enter a valid Indian mobile number.'),
  notes: z.string().trim().max(300, 'Keep notes under 300 characters.'),
})

export type BookingDetailsValues = z.infer<typeof bookingDetailsSchema>
