import { http, HttpResponse } from 'msw'
import { db, toPublicUser } from '@/mocks/db'
import type { LoginPayload, RegisterPayload } from '@/features/auth/types/auth.types'
import { api, apiError, getAuthUser, getBearer, networkDelay } from './utils'

export const authHandlers = [
  http.post(api('/auth/login'), async ({ request }) => {
    await networkDelay()
    const { email, password } = (await request.json()) as LoginPayload
    const user = db.users.findByEmail(email)
    if (!user || user.password !== password) return apiError(401, 'Invalid email or password.')
    if (user.status !== 'active') return apiError(403, 'This account has been deactivated.')

    db.refreshSession.set(user.id)
    db.users.update(user.id, { lastLoginAt: new Date().toISOString() })
    return HttpResponse.json({ user: toPublicUser(user), accessToken: db.tokens.issue(user.id) })
  }),

  http.post(api('/auth/register'), async ({ request }) => {
    await networkDelay()
    const body = (await request.json()) as RegisterPayload
    if (!body.name?.trim() || !body.email?.trim() || !body.password) {
      return apiError(422, 'Please fill in all required fields.')
    }
    if (db.users.findByEmail(body.email)) {
      return apiError(409, 'An account with this email already exists.', {
        email: 'This email is already registered.',
      })
    }
    const user = db.users.create({
      name: body.name.trim(),
      email: body.email.trim(),
      phone: body.phone?.trim() || undefined,
      password: body.password,
    })
    db.refreshSession.set(user.id)
    return HttpResponse.json({ user: toPublicUser(user), accessToken: db.tokens.issue(user.id) }, { status: 201 })
  }),

  http.post(api('/auth/refresh'), async () => {
    await networkDelay()
    const userId = db.refreshSession.get()
    const user = userId ? db.users.findById(userId) : undefined
    if (!user || user.status !== 'active') {
      db.refreshSession.set(null)
      return apiError(401, 'Session expired. Please sign in again.')
    }
    return HttpResponse.json({ accessToken: db.tokens.issue(user.id) })
  }),

  http.post(api('/auth/logout'), async ({ request }) => {
    await networkDelay()
    db.tokens.revoke(getBearer(request))
    db.refreshSession.set(null)
    return new HttpResponse(null, { status: 204 })
  }),

  http.post(api('/auth/forgot-password'), async () => {
    await networkDelay()
    // Always succeed so the endpoint can't be used to discover registered emails.
    return HttpResponse.json({ message: 'If that email is registered, a reset link is on its way.' })
  }),

  http.get(api('/auth/me'), async ({ request }) => {
    await networkDelay()
    const user = getAuthUser(request)
    if (!user) return apiError(401, 'Not authenticated.')
    return HttpResponse.json(toPublicUser(user))
  }),
]
