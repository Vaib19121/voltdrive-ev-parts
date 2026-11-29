import { apiClient } from '@/shared/lib/api-client'
import type {
  AuthResponse,
  ForgotPasswordPayload,
  LoginPayload,
  RegisterPayload,
  User,
} from '../types/auth.types'

export const authApi = {
  login: (payload: LoginPayload) => apiClient.post<AuthResponse>('/auth/login', payload).then((r) => r.data),

  register: (payload: RegisterPayload) =>
    apiClient.post<AuthResponse>('/auth/register', payload).then((r) => r.data),

  logout: () => apiClient.post<void>('/auth/logout').then(() => undefined),

  me: () => apiClient.get<User>('/auth/me').then((r) => r.data),

  forgotPassword: (payload: ForgotPasswordPayload) =>
    apiClient.post<{ message: string }>('/auth/forgot-password', payload).then((r) => r.data),
}
