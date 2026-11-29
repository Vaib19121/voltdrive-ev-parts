import { zodResolver } from '@hookform/resolvers/zod'
import { MailCheck } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { Button } from '@/shared/components/ui/button'
import { Field, FieldError, FieldGroup, FieldLabel } from '@/shared/components/ui/field'
import { Input } from '@/shared/components/ui/input'
import { getErrorMessage } from '@/shared/lib/api-client'
import { useForgotPassword } from '../hooks/useAuth'
import { type ForgotPasswordFormValues, forgotPasswordSchema } from '../schemas/auth.schema'
import { FormAlert } from './FormAlert'

export function ForgotPasswordForm() {
  const forgot = useForgotPassword()
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ForgotPasswordFormValues>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: { email: '' },
  })

  if (forgot.isSuccess) {
    return (
      <div className="flex flex-col items-center gap-3 py-4 text-center">
        <MailCheck className="size-10 text-primary" aria-hidden />
        <p className="text-sm text-muted-foreground">{forgot.data.message}</p>
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit((values) => forgot.mutate(values))} noValidate className="space-y-5">
      <FormAlert message={forgot.isError ? getErrorMessage(forgot.error) : undefined} />
      <FieldGroup>
        <Field data-invalid={!!errors.email}>
          <FieldLabel htmlFor="email">Email</FieldLabel>
          <Input id="email" type="email" autoComplete="email" aria-invalid={!!errors.email} {...register('email')} />
          <FieldError errors={[errors.email]} />
        </Field>
      </FieldGroup>
      <Button type="submit" size="lg" className="w-full" disabled={forgot.isPending}>
        {forgot.isPending ? 'Sending…' : 'Send reset link'}
      </Button>
    </form>
  )
}
