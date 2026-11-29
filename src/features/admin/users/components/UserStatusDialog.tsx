import { useState } from 'react'
import { ConfirmDialog } from '@/shared/components/ConfirmDialog'
import { Button } from '@/shared/components/ui/button'
import { useSetUserStatus } from '../hooks/useAdminUsers'
import type { AdminUserDetail } from '../types/user-admin.types'

export function UserStatusDialog({ user, disabled }: { user: AdminUserDetail; disabled?: boolean }) {
  const [open, setOpen] = useState(false)
  const setStatus = useSetUserStatus()
  const deactivating = user.status === 'active'

  return (
    <>
      <Button variant={deactivating ? 'destructive' : 'outline'} disabled={disabled} onClick={() => setOpen(true)}>
        {deactivating ? 'Deactivate account' : 'Reactivate account'}
      </Button>
      <ConfirmDialog
        open={open}
        onOpenChange={setOpen}
        destructive={deactivating}
        title={deactivating ? `Deactivate ${user.name}?` : `Reactivate ${user.name}?`}
        description={
          deactivating
            ? 'They’ll be signed out and won’t be able to sign in or place orders. Their order history is kept.'
            : 'They’ll be able to sign in and place orders again.'
        }
        confirmLabel={deactivating ? 'Deactivate' : 'Reactivate'}
        isPending={setStatus.isPending}
        onConfirm={() =>
          setStatus.mutate({ userId: user.id, status: deactivating ? 'inactive' : 'active' }, { onSuccess: () => setOpen(false) })
        }
      />
    </>
  )
}
