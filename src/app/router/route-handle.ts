import type { Params } from 'react-router'

/** Data attached to routes via `handle`, read by AdminBreadcrumbs through useMatches(). */
export interface RouteHandle {
  crumb?: string | ((params: Params) => string)
}
