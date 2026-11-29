import { http, HttpResponse } from 'msw'
import { CHAT_MAX_LENGTH, type ChatMessage, type SendMessagePayload } from '@/features/chatbot/types/chat.types'
import { greeting, isEscalationRequest, respond } from '@/mocks/chatbot/engine'
import { api, apiError, getAuthUser, networkDelay } from './utils'

interface Session {
  userId: string | null
  misses: number
  sentAt: number[]
}

/** In-memory sessions (a real backend would persist transcripts with retention rules). */
const sessions = new Map<string, Session>()
const RATE_LIMIT = { max: 15, windowMs: 60_000 }

const message = (reply: Omit<ChatMessage, 'id' | 'createdAt' | 'role'>): ChatMessage => ({
  id: `msg_${crypto.randomUUID().slice(0, 10)}`,
  role: 'assistant',
  createdAt: new Date().toISOString(),
  ...reply,
})

export const chatHandlers = [
  http.post(api('/chat/sessions'), async ({ request }) => {
    await networkDelay()
    const user = getAuthUser(request)
    const sessionId = `chat_${crypto.randomUUID().slice(0, 12)}`
    sessions.set(sessionId, { userId: user?.id ?? null, misses: 0, sentAt: [] })
    return HttpResponse.json({ sessionId, messages: [message(greeting(user))] }, { status: 201 })
  }),

  http.post(api('/chat/sessions/:sessionId/messages'), async ({ request, params }) => {
    await networkDelay()
    const session = sessions.get(String(params.sessionId))
    if (!session) return apiError(404, 'This chat has expired. Start a new conversation.', { session: 'expired' })

    // A session is bound to the identity that started it; personal data never crosses accounts.
    const user = getAuthUser(request)
    if ((user?.id ?? null) !== session.userId) return apiError(409, 'Your sign-in changed. Please start a new conversation.', { session: 'expired' })

    const now = Date.now()
    session.sentAt = session.sentAt.filter((t) => now - t < RATE_LIMIT.windowMs)
    if (session.sentAt.length >= RATE_LIMIT.max) return apiError(429, 'You’re sending messages too quickly. Please wait a moment.')
    session.sentAt.push(now)

    const body = (await request.json()) as SendMessagePayload
    const text = (body.text ?? '').trim()
    if (!body.action && !text) return apiError(422, 'Message is empty.')
    if (text.length > CHAT_MAX_LENGTH) return apiError(422, `Messages can be up to ${CHAT_MAX_LENGTH} characters.`)

    if (body.action === 'escalate' || isEscalationRequest(text)) {
      session.misses = 0
      const ticketId = `SUP-${String(Math.floor(10_000 + Math.random() * 89_999))}`
      return HttpResponse.json({
        messages: [
          message({
            text: user
              ? `I’ve passed this conversation to our support team. Someone will contact you on your registered number within 2 working hours (9 am–7 pm, Mon–Sat).`
              : `I’ve passed this conversation to our support team. For a call back, please sign in — or reach us directly at +91 80 4110 2200 (9 am–7 pm, Mon–Sat).`,
            blocks: [{ type: 'escalation', ticketId, channel: user ? 'Call back' : 'Phone' }],
          }),
        ],
      })
    }

    // Simulate "thinking" time proportional to the question.
    await new Promise((r) => setTimeout(r, Math.min(900, 200 + text.length * 8)))
    const { reply, understood } = respond(text, { user, misses: session.misses })
    session.misses = understood ? 0 : session.misses + 1
    return HttpResponse.json({ messages: [message(reply)] })
  }),
]
