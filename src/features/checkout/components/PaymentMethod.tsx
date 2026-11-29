import { Building2, CreditCard, Smartphone } from 'lucide-react'
import { Controller, useFormContext } from 'react-hook-form'
import { paymentMethodLabels } from '@/features/orders/orders.constants'
import { PAYMENT_METHODS, type PaymentMethodType } from '@/features/orders/types/order.types'
import { FieldError, FieldLegend, FieldSet } from '@/shared/components/ui/field'
import { RadioGroup, RadioGroupItem } from '@/shared/components/ui/radio-group'
import { cn } from '@/shared/lib/utils'
import type { CheckoutFormValues } from '../schemas/checkout.schema'

const icons: Record<PaymentMethodType, typeof CreditCard> = { card: CreditCard, upi: Smartphone, netbanking: Building2 }
const hints: Record<PaymentMethodType, string> = {
  card: 'Visa, Mastercard, RuPay',
  upi: 'Pay from any UPI app',
  netbanking: 'All major Indian banks',
}

/** Card/UPI details are entered on the payment provider's page, never in our app. */
export function PaymentMethod() {
  const { control } = useFormContext<CheckoutFormValues>()
  return (
    <Controller
      control={control}
      name="paymentMethod"
      render={({ field, fieldState }) => (
        <FieldSet>
          <FieldLegend>Payment method</FieldLegend>
          <RadioGroup value={field.value ?? ''} onValueChange={field.onChange} className="gap-2" aria-invalid={fieldState.invalid}>
            {PAYMENT_METHODS.map((method) => {
              const Icon = icons[method]
              return (
                <label
                  key={method}
                  htmlFor={`pay-${method}`}
                  className={cn(
                    'flex cursor-pointer items-center gap-3 rounded-xl border p-3 transition-colors hover:bg-muted/50',
                    field.value === method && 'border-primary bg-primary/5 hover:bg-primary/5',
                  )}
                >
                  <RadioGroupItem id={`pay-${method}`} value={method} />
                  <Icon className="size-5 text-muted-foreground" aria-hidden />
                  <span className="flex-1">
                    <span className="block text-sm font-medium">{paymentMethodLabels[method]}</span>
                    <span className="block text-xs text-muted-foreground">{hints[method]}</span>
                  </span>
                </label>
              )
            })}
          </RadioGroup>
          <p className="text-xs text-muted-foreground">You’ll enter payment details securely on our payment partner’s page.</p>
          <FieldError errors={[fieldState.error]} />
        </FieldSet>
      )}
    />
  )
}
