import { useState } from 'react'
import { FULFILLMENT_TRANSITIONS, fulfillmentStatusLabels } from '@/features/orders/orders.constants'
import type { FulfillmentStatus } from '@/features/orders/types/order.types'
import { Button } from '@/shared/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/shared/components/ui/dialog'
import { Label } from '@/shared/components/ui/label'
import { RadioGroup, RadioGroupItem } from '@/shared/components/ui/radio-group'
import { Textarea } from '@/shared/components/ui/textarea'
import { getErrorMessage } from '@/shared/lib/api-client'
import { cn } from '@/shared/lib/utils'
import { useUpdateOrderStatus } from '../hooks/useAdminOrders'
import type { AdminOrder } from '../types/admin-order.types'

export function UpdateOrderStatusDialog({ order }: { order: AdminOrder }) {
  const [open, setOpen] = useState(false)
  const [status, setStatus] = useState<FulfillmentStatus | ''>('')
  const [note, setNote] = useState('')
  const update = useUpdateOrderStatus(order.id)

  const unpaid = order.paymentStatus !== 'paid'
  // Only offer transitions the server will accept.
  const options = FULFILLMENT_TRANSITIONS[order.fulfillmentStatus].filter((s) => s === 'cancelled' || !unpaid)
  if (!options.length) return null

  const reset = () => {
    setStatus('')
    setNote('')
    update.reset()
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        setOpen(next)
        if (!next) reset()
      }}
    >
      <DialogTrigger asChild>
        <Button>Update status</Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Update order {order.id}</DialogTitle>
          <DialogDescription>
            Currently <strong>{fulfillmentStatusLabels[order.fulfillmentStatus]}</strong>. Only valid next steps are listed.
            {unpaid && ' This order is unpaid, so it can only be cancelled.'}
          </DialogDescription>
        </DialogHeader>
        <form
          id="order-status-form"
          className="space-y-4"
          onSubmit={(event) => {
            event.preventDefault()
            if (!status) return
            update.mutate({ status, note: note.trim() || undefined }, { onSuccess: () => setOpen(false) })
          }}
        >
          <RadioGroup value={status} onValueChange={(v) => setStatus(v as FulfillmentStatus)} className="gap-2" aria-label="New status">
            {options.map((option) => (
              <label
                key={option}
                htmlFor={`status-${option}`}
                className={cn(
                  'flex cursor-pointer items-center gap-3 rounded-lg border p-3 text-sm hover:bg-muted/50',
                  status === option && 'border-primary bg-primary/5',
                  option === 'cancelled' && status === option && 'border-destructive bg-destructive/5',
                )}
              >
                <RadioGroupItem id={`status-${option}`} value={option} />
                {fulfillmentStatusLabels[option]}
              </label>
            ))}
          </RadioGroup>
          {status === 'cancelled' && order.paymentStatus === 'paid' && (
            <p className="rounded-lg bg-destructive/10 p-3 text-sm text-destructive">
              Cancelling a paid order refunds {order.customer.name}. This can’t be undone.
            </p>
          )}
          <div className="space-y-2">
            <Label htmlFor="status-note">Note for the customer (optional)</Label>
            <Textarea id="status-note" value={note} onChange={(e) => setNote(e.target.value)} maxLength={200} rows={2} placeholder="e.g. Arriving between 2 pm and 5 pm" />
          </div>
          {update.isError && (
            <p role="alert" className="text-sm text-destructive">
              {getErrorMessage(update.error)}
            </p>
          )}
        </form>
        <DialogFooter>
          <Button variant="ghost" onClick={() => setOpen(false)}>
            Close
          </Button>
          <Button
            type="submit"
            form="order-status-form"
            variant={status === 'cancelled' ? 'destructive' : 'default'}
            disabled={!status || update.isPending}
          >
            {update.isPending ? 'Saving…' : status === 'cancelled' ? 'Cancel order' : 'Save status'}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
