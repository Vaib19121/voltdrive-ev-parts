import { delay, HttpResponse } from 'msw'
import { env } from '@/app/config/env'
import { db } from '@/mocks/db'

/** Builds a full mock URL from an API path, honouring VITE_API_BASE_URL. */
export const api = (path: string) => `${env.apiBaseUrl.replace(/\/$/, '')}${path}`

/** Realistic network latency so loading states are visible. */
export const networkDelay = () => delay(400 + Math.random() * 400)

export function apiError(status: number, message: string, fieldErrors?: Record<string, string>) {
  return HttpResponse.json({ message, fieldErrors }, { status })
}

export function getBearer(request: Request) {
  return request.headers.get('Authorization')?.replace(/^Bearer\s+/i, '') || undefined
}

/**
 * Returns the authenticated user record, or undefined if the token is missing/expired
 * or the account has been deactivated (deactivation takes effect immediately).
 */
export function getAuthUser(request: Request) {
  const userId = db.tokens.resolve(getBearer(request))
  const user = userId ? db.users.findById(userId) : undefined
  return user?.status === 'active' ? user : undefined
}

/** Resolves the caller and checks their role. Returns a ready error response on failure. */
export function requireRole(request: Request, roles: string[]) {
  const user = getAuthUser(request)
  if (!user) return { error: apiError(401, 'Not authenticated.') } as const
  if (!roles.includes(user.role)) return { error: apiError(403, 'You don’t have permission to do that.') } as const
  return { user } as const
}

/** Parses "field:dir" sort params. */
export function parseSort(value: string | null, allowed: string[], fallback: [string, 'asc' | 'desc']) {
  const [field, dir] = (value ?? '').split(':')
  return allowed.includes(field ?? '') ? ([field!, dir === 'asc' ? 'asc' : 'desc'] as const) : fallback
}

export function paginate<T>(items: T[], url: URL, defaultSize = 10) {
  const pageSize = Math.min(100, Math.max(1, Number(url.searchParams.get('pageSize')) || defaultSize))
  const totalPages = Math.max(1, Math.ceil(items.length / pageSize))
  const page = Math.min(totalPages, Math.max(1, Number(url.searchParams.get('page')) || 1))
  return { items: items.slice((page - 1) * pageSize, page * pageSize), page, pageSize, total: items.length }
}

export function compareBy<T>(get: (item: T) => string | number, dir: 'asc' | 'desc') {
  return (a: T, b: T) => {
    const x = get(a)
    const y = get(b)
    const result = typeof x === 'number' && typeof y === 'number' ? x - y : String(x).localeCompare(String(y))
    return dir === 'asc' ? result : -result
  }
}
