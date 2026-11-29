import { Link } from 'react-router'
import { paths } from '@/app/router/paths'
import { Button } from '@/shared/components/ui/button'

export function NotFoundPage() {
  return (
    <div className="flex flex-col items-center gap-4 px-6 py-24 text-center">
      <p className="font-heading text-6xl font-bold text-primary">404</p>
      <div className="space-y-1">
        <h1 className="text-xl font-semibold">Page not found</h1>
        <p className="text-sm text-muted-foreground">The page you're looking for doesn't exist or was moved.</p>
      </div>
      <Button asChild>
        <Link to={paths.home}>Go home</Link>
      </Button>
    </div>
  )
}
