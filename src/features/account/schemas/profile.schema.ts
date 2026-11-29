import { z } from 'zod'

export const profileSchema = z.object({
  name: z.string().trim().min(2, 'Enter your full name.').max(80),
  phone: z
    .string()
    .trim()
    .regex(/^[+\d][\d\s-]{7,16}$/, 'Enter a valid phone number.')
    .or(z.literal('')),
})

export type ProfileFormValues = z.infer<typeof profileSchema>
