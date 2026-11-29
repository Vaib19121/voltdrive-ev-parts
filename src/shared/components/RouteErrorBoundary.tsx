import { isRouteErrorResponse, useRouteError } from 'react-router'
import { ErrorState } from './ErrorState'
import { NotFoundPage } from './NotFoundPage'

/** Router-level error element: catches render/loader errors and lazy-chunk failures. */
export function RouteErrorBoundary() {
  const error = useRouteError()

  if (isRouteErrorResponse(error) && error.status === 404) return <NotFoundPage />

  return (
    <div className="flex min-h-[60svh] items-center justify-center">
      <ErrorState
        title="This page failed to load"
        error={isRouteErrorResponse(error) ? new Error(error.statusText) : error}
        onRetry={() => window.location.reload()}
      />
    </div>
  )
}
