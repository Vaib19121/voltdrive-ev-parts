import { ShieldCheck } from 'lucide-react'
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/shared/components/ui/alert-dialog'
import { Button } from '@/shared/components/ui/button'
import { formatCurrency } from '@/shared/lib/formatters'
import type { usePaymentFlow } from '../hooks/usePaymentFlow'

/**
 * MOCK ONLY: stands in for the payment provider's hosted checkout page so both
 * outcomes can be exercised without a real gateway. Replace with a redirect to
 * the provider when integrating.
 */
export function PaymentGatewayDialog({ flow }: { flow: ReturnType<typeof usePaymentFlow> }) {
  const { session, pay, cancel, isProcessing } = flow

  return (
    <AlertDialog open={!!session} onOpenChange={(open) => !open && !isProcessing && cancel()}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle className="flex items-center gap-2">
            <ShieldCheck className="size-5 text-primary" aria-hidden /> Simulated payment page
          </AlertDialogTitle>
          <AlertDialogDescription>
            Development mock of the payment partner’s page. In production you’d be redirected to the provider, and our
            server would confirm the payment via its webhook.
          </AlertDialogDescription>
        </AlertDialogHeader>
        {session && (
          <div className="rounded-lg bg-muted p-4 text-center">
            <p className="text-xs text-muted-foreground">Order {session.orderId}</p>
            <p className="font-heading text-2xl font-bold">{formatCurrency(session.amount, session.currency)}</p>
          </div>
        )}
        <AlertDialogFooter className="sm:flex-col sm:items-stretch sm:space-x-0">
          <Button disabled={isProcessing} onClick={() => pay('success')}>
            {isProcessing ? 'Processing…' : `Pay ${session ? formatCurrency(session.amount, session.currency) : ''}`}
          </Button>
          <Button variant="outline" disabled={isProcessing} onClick={() => pay('failure')}>
            Simulate declined payment
          </Button>
          <Button variant="ghost" disabled={isProcessing} onClick={cancel}>
            Cancel and pay later
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
