import { zodResolver } from '@hookform/resolvers/zod'
import { Controller, useForm } from 'react-hook-form'
import { Button } from '@/shared/components/ui/button'
import { Checkbox } from '@/shared/components/ui/checkbox'
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from '@/shared/components/ui/field'
import { Input } from '@/shared/components/ui/input'
import { getErrorMessage, getFieldErrors } from '@/shared/lib/api-client'
import { useRegister } from '../hooks/useAuth'
import { type RegisterFormValues, registerSchema } from '../schemas/auth.schema'
import { FormAlert } from './FormAlert'
import { PasswordInput } from './PasswordInput'

export function RegisterForm() {
  const registerUser = useRegister()
  const {
    register,
    control,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: { name: '', email: '', phone: '', password: '', confirmPassword: '', acceptTerms: false },
  })

  const onSubmit = handleSubmit(({ name, email, phone, password }) =>
    registerUser.mutate(
      { name, email, phone: phone || undefined, password },
      {
        onError: (error) => {
          // Map server-side field errors (e.g. duplicate email) back onto inputs.
          Object.entries(getFieldErrors(error) ?? {}).forEach(([field, message]) =>
            setError(field as keyof RegisterFormValues, { message }),
          )
        },
      },
    ),
  )

  const serverError = registerUser.isError && !getFieldErrors(registerUser.error) ? getErrorMessage(registerUser.error) : undefined

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-5">
      <FormAlert message={serverError} />
      <FieldGroup>
        <Field data-invalid={!!errors.name}>
          <FieldLabel htmlFor="name">Full name</FieldLabel>
          <Input id="name" autoComplete="name" aria-invalid={!!errors.name} {...register('name')} />
          <FieldError errors={[errors.name]} />
        </Field>
        <Field data-invalid={!!errors.email}>
          <FieldLabel htmlFor="email">Email</FieldLabel>
          <Input id="email" type="email" autoComplete="email" aria-invalid={!!errors.email} {...register('email')} />
          <FieldError errors={[errors.email]} />
        </Field>
        <Field data-invalid={!!errors.phone}>
          <FieldLabel htmlFor="phone">
            Phone <span className="font-normal text-muted-foreground">(optional)</span>
          </FieldLabel>
          <Input id="phone" type="tel" autoComplete="tel" aria-invalid={!!errors.phone} {...register('phone')} />
          <FieldDescription>Used for delivery and service appointment updates.</FieldDescription>
          <FieldError errors={[errors.phone]} />
        </Field>
        <Field data-invalid={!!errors.password}>
          <FieldLabel htmlFor="password">Password</FieldLabel>
          <PasswordInput
            id="password"
            autoComplete="new-password"
            aria-invalid={!!errors.password}
            {...register('password')}
          />
          <FieldDescription>At least 8 characters with upper- and lowercase letters and a number.</FieldDescription>
          <FieldError errors={[errors.password]} />
        </Field>
        <Field data-invalid={!!errors.confirmPassword}>
          <FieldLabel htmlFor="confirmPassword">Confirm password</FieldLabel>
          <PasswordInput
            id="confirmPassword"
            autoComplete="new-password"
            aria-invalid={!!errors.confirmPassword}
            {...register('confirmPassword')}
          />
          <FieldError errors={[errors.confirmPassword]} />
        </Field>
        <Controller
          control={control}
          name="acceptTerms"
          render={({ field, fieldState }) => (
            <Field orientation="horizontal" data-invalid={fieldState.invalid}>
              <Checkbox
                id="acceptTerms"
                checked={field.value}
                onCheckedChange={(checked) => field.onChange(checked === true)}
                onBlur={field.onBlur}
                aria-invalid={fieldState.invalid}
              />
              <div className="space-y-1">
                <FieldLabel htmlFor="acceptTerms" className="font-normal">
                  I agree to the Terms of Service and Privacy Policy
                </FieldLabel>
                <FieldError errors={[fieldState.error]} />
              </div>
            </Field>
          )}
        />
      </FieldGroup>
      <Button type="submit" size="lg" className="w-full" disabled={registerUser.isPending}>
        {registerUser.isPending ? 'Creating account…' : 'Create account'}
      </Button>
    </form>
  )
}
