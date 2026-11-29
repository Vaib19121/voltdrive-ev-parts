import { http, HttpResponse } from 'msw'
import { db, toPublicUser } from '@/mocks/db'
import { api, apiError, getAuthUser, networkDelay } from './utils'

export const accountHandlers = [
  http.get(api('/users/me'), async ({ request }) => {
    await networkDelay()
    const user = getAuthUser(request)
    if (!user) return apiError(401, 'Not authenticated.')
    return HttpResponse.json(toPublicUser(user))
  }),

  http.patch(api('/users/me'), async ({ request }) => {
    await networkDelay()
    const user = getAuthUser(request)
    if (!user) return apiError(401, 'Not authenticated.')
    const body = (await request.json()) as { name?: string; phone?: string }
    const name = body.name?.trim()
    if (!name || name.length < 2) return apiError(422, 'Please enter your full name.', { name: 'Enter your full name.' })
    // Only whitelisted fields are writable; role/email changes go through other flows.
    const updated = db.users.update(user.id, { name, phone: body.phone?.trim() || undefined })!
    return HttpResponse.json(toPublicUser(updated))
  }),
]
