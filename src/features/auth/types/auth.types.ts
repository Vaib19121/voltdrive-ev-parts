import type { Role } from '@/app/config/constants'
import type { ID, ISODateString } from '@/shared/types/common.types'

export interface User {
  id: ID
  name: string
  email: string
  phone?: string
  role: Role
  createdAt: ISODateString
}

export interface LoginPayload {
  email: string
  password: string
}

export interface RegisterPayload {
  name: string
  email: string
  phone?: string
  password: string
}

export interface ForgotPasswordPayload {
  email: string
}

export interface AuthResponse {
  user: User
  accessToken: string
}
