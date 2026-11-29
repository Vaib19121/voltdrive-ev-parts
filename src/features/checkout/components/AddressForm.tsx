import { Controller, useFormContext } from 'react-hook-form'
import { Field, FieldError, FieldGroup, FieldLabel, FieldLegend, FieldSet } from '@/shared/components/ui/field'
import { Input } from '@/shared/components/ui/input'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/shared/components/ui/select'
import { INDIAN_STATES } from '../checkout.constants'
import type { CheckoutFormValues } from '../schemas/checkout.schema'

/** Delivery address fields. Must render inside a <FormProvider> for CheckoutFormValues. */
export function AddressForm() {
  const {
    register,
    control,
    formState: { errors },
  } = useFormContext<CheckoutFormValues>()
  const e = errors.shippingAddress

  return (
    <FieldSet>
      <FieldLegend>Delivery address</FieldLegend>
      <FieldGroup className="grid gap-4 sm:grid-cols-2">
        <Field data-invalid={!!e?.fullName}>
          <FieldLabel htmlFor="fullName">Full name</FieldLabel>
          <Input id="fullName" autoComplete="name" aria-invalid={!!e?.fullName} {...register('shippingAddress.fullName')} />
          <FieldError errors={[e?.fullName]} />
        </Field>
        <Field data-invalid={!!e?.phone}>
          <FieldLabel htmlFor="phone">Mobile number</FieldLabel>
          <Input id="phone" type="tel" autoComplete="tel" aria-invalid={!!e?.phone} {...register('shippingAddress.phone')} />
          <FieldError errors={[e?.phone]} />
        </Field>
        <Field data-invalid={!!e?.line1} className="sm:col-span-2">
          <FieldLabel htmlFor="line1">House / flat, street</FieldLabel>
          <Input id="line1" autoComplete="address-line1" aria-invalid={!!e?.line1} {...register('shippingAddress.line1')} />
          <FieldError errors={[e?.line1]} />
        </Field>
        <Field data-invalid={!!e?.line2} className="sm:col-span-2">
          <FieldLabel htmlFor="line2">
            Area, landmark <span className="font-normal text-muted-foreground">(optional)</span>
          </FieldLabel>
          <Input id="line2" autoComplete="address-line2" {...register('shippingAddress.line2')} />
          <FieldError errors={[e?.line2]} />
        </Field>
        <Field data-invalid={!!e?.city}>
          <FieldLabel htmlFor="city">City</FieldLabel>
          <Input id="city" autoComplete="address-level2" aria-invalid={!!e?.city} {...register('shippingAddress.city')} />
          <FieldError errors={[e?.city]} />
        </Field>
        <Field data-invalid={!!e?.pincode}>
          <FieldLabel htmlFor="pincode">PIN code</FieldLabel>
          <Input
            id="pincode"
            inputMode="numeric"
            autoComplete="postal-code"
            maxLength={6}
            aria-invalid={!!e?.pincode}
            {...register('shippingAddress.pincode')}
          />
          <FieldError errors={[e?.pincode]} />
        </Field>
        <Controller
          control={control}
          name="shippingAddress.state"
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid} className="sm:col-span-2">
              <FieldLabel htmlFor="state">State</FieldLabel>
              <Select value={field.value ?? ''} onValueChange={field.onChange}>
                <SelectTrigger id="state" className="w-full" aria-invalid={fieldState.invalid} onBlur={field.onBlur}>
                  <SelectValue placeholder="Select a state" />
                </SelectTrigger>
                <SelectContent>
                  {INDIAN_STATES.map((state) => (
                    <SelectItem key={state} value={state}>
                      {state}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <FieldError errors={[fieldState.error]} />
            </Field>
          )}
        />
      </FieldGroup>
    </FieldSet>
  )
}
