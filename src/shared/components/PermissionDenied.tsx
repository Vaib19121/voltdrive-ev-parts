import { ShieldAlert } from 'lucide-react'
import { Link } from 'react-router'
import { paths } from '@/app/router/paths'
import { Button } from '@/shared/components/ui/button'

export function PermissionDenied() {
  return (
    <div role="alert" className="flex flex-col items-center gap-3 px-6 py-20 text-center">
      <div className="flex size-12 items-center justify-center rounded-full bg-destructive/10">
        <ShieldAlert className="size-6 text-destructive" aria-hidden />
      </div>
      <div className="space-y-1">
        <h1 className="text-lg font-semibold">You don't have access to this page</h1>
        <p className="max-w-md text-sm text-muted-foreground">
          Your account doesn't have permission to view this section. Contact an administrator if you think this is
          a mistake.
        </p>
      </div>
      <Button asChild variant="outline">
        <Link to={paths.home}>Back to store</Link>
      </Button>
    </div>
  )
}
