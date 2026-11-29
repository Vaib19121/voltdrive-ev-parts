import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import { toast } from 'sonner'
import type { User } from '@/features/auth/types/auth.types'
import { Button } from '@/shared/components/ui/button'
import { Field, FieldDescription, FieldError, FieldGroup, FieldLabel } from '@/shared/components/ui/field'
import { Input } from '@/shared/components/ui/input'
import { queryKeys } from '@/shared/constants/query-keys'
import { getErrorMessage, getFieldErrors } from '@/shared/lib/api-client'
import { accountApi } from '../api/account.api'
import { type ProfileFormValues, profileSchema } from '../schemas/profile.schema'

export function ProfileForm({ user }: { user: User }) {
  const queryClient = useQueryClient()
  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isDirty },
  } = useForm<ProfileFormValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: { name: user.name, phone: user.phone ?? '' },
  })

  const save = useMutation({
    mutationFn: accountApi.updateProfile,
    onSuccess: (updated) => {
      // The signed-in user is cached under auth.me; update it so the header etc. reflect the change.
      queryClient.setQueryData(queryKeys.auth.me, updated)
      reset({ name: updated.name, phone: updated.phone ?? '' })
      toast.success('Profile updated')
    },
    onError: (error) => {
      const fieldErrors = getFieldErrors(error)
      if (fieldErrors) Object.entries(fieldErrors).forEach(([f, message]) => setError(f as keyof ProfileFormValues, { message }))
      else toast.error(getErrorMessage(error))
    },
  })

  return (
    <form onSubmit={handleSubmit((v) => save.mutate({ name: v.name, phone: v.phone || undefined }))} noValidate className="space-y-5">
      <FieldGroup className="grid gap-4 sm:grid-cols-2">
        <Field data-invalid={!!errors.name}>
          <FieldLabel htmlFor="name">Full name</FieldLabel>
          <Input id="name" autoComplete="name" aria-invalid={!!errors.name} {...register('name')} />
          <FieldError errors={[errors.name]} />
        </Field>
        <Field data-invalid={!!errors.phone}>
          <FieldLabel htmlFor="phone">Phone</FieldLabel>
          <Input id="phone" type="tel" autoComplete="tel" aria-invalid={!!errors.phone} {...register('phone')} />
          <FieldError errors={[errors.phone]} />
        </Field>
        <Field className="sm:col-span-2">
          <FieldLabel htmlFor="email">Email</FieldLabel>
          <Input id="email" value={user.email} disabled readOnly />
          <FieldDescription>Contact support to change the email on your account.</FieldDescription>
        </Field>
      </FieldGroup>
      <div className="flex gap-2">
        <Button type="submit" disabled={!isDirty || save.isPending}>
          {save.isPending ? 'Saving…' : 'Save changes'}
        </Button>
        {isDirty && (
          <Button type="button" variant="ghost" onClick={() => reset()}>
            Cancel
          </Button>
        )}
      </div>
    </form>
  )
}
