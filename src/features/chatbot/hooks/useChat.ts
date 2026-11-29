import { useMutation } from '@tanstack/react-query'
import { useAuth } from '@/features/auth/hooks/useAuth'
import { getErrorMessage, getFieldErrors } from '@/shared/lib/api-client'
import { chatbotApi } from '../api/chatbot.api'
import { useChatStore } from '../store/chat.store'
import type { ChatMessage, SendMessagePayload } from '../types/chat.types'

const isExpired = (error: unknown) => getFieldErrors(error)?.session === 'expired'

const localMessage = (text: string): ChatMessage => ({
  id: `local_${crypto.randomUUID().slice(0, 8)}`,
  role: 'user',
  text,
  createdAt: new Date().toISOString(),
  status: 'sending',
})

export function useChat() {
  const { user } = useAuth()
  const { sessionId, messages, startSession, replaceSession, append, update } = useChatStore()

  const start = useMutation({
    mutationFn: chatbotApi.startSession,
    onSuccess: (session) => startSession(session.sessionId, user?.id ?? null, session.messages),
  })

  const send = useMutation({
    mutationFn: async ({ payload }: { payload: SendMessagePayload; localId: string }) => {
      let id = useChatStore.getState().sessionId ?? (await start.mutateAsync()).sessionId
      try {
        return await chatbotApi.send(id, payload)
      } catch (error) {
        // The server dropped the session (expired or sign-in changed): open a new one, keep the transcript, retry once.
        if (!isExpired(error)) throw error
        id = (await chatbotApi.startSession()).sessionId
        replaceSession(id, user?.id ?? null)
        return chatbotApi.send(id, payload)
      }
    },
    onSuccess: (response, { localId }) => {
      update(localId, { status: undefined })
      append(...response.messages)
    },
    onError: (_error, { localId }) => update(localId, { status: 'failed' }),
  })

  const dispatch = (text: string, payload: SendMessagePayload) => {
    if (send.isPending) return
    const local = localMessage(text)
    append(local)
    send.mutate({ payload, localId: local.id })
  }

  return {
    sessionId,
    messages,
    /** Opens the conversation (greeting) the first time the panel is shown. */
    begin: () => {
      if (!useChatStore.getState().sessionId && !start.isPending) start.mutate()
    },
    isStarting: start.isPending,
    startError: start.isError ? getErrorMessage(start.error) : null,
    retryStart: () => start.mutate(),
    isReplying: send.isPending,
    sendError: send.isError ? getErrorMessage(send.error) : null,
    sendText: (text: string) => {
      const trimmed = text.trim()
      if (trimmed) dispatch(trimmed, { text: trimmed })
    },
    escalate: () => dispatch('Talk to a person', { action: 'escalate' }),
    retry: (message: ChatMessage) => {
      if (send.isPending) return
      update(message.id, { status: 'sending' })
      send.mutate({ payload: message.text === 'Talk to a person' ? { action: 'escalate' } : { text: message.text }, localId: message.id })
    },
  }
}
