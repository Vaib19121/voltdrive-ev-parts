import { apiClient } from '@/shared/lib/api-client'
import type { ChatSession, SendMessagePayload, SendMessageResponse } from '../types/chat.types'

/** The browser only talks to our backend; any model keys stay on the server. */
export const chatbotApi = {
  startSession: () => apiClient.post<ChatSession>('/chat/sessions').then((r) => r.data),
  send: (sessionId: string, payload: SendMessagePayload) =>
    apiClient.post<SendMessageResponse>(`/chat/sessions/${encodeURIComponent(sessionId)}/messages`, payload).then((r) => r.data),
}
