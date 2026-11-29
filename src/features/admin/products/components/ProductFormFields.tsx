import type { ComponentProps, ReactNode } from 'react'
import { type FieldPath, get, useFormContext } from 'react-hook-form'
import { Field, FieldDescription, FieldError, FieldLabel } from '@/shared/components/ui/field'
import { Input } from '@/shared/components/ui/input'
import type { ProductFormInput } from '../schemas/product-admin.schema'

type Name = FieldPath<ProductFormInput>

interface BaseProps {
  name: Name
  label: ReactNode
  description?: ReactNode
  className?: string
}

function useFieldError(name: Name) {
  const {
    formState: { errors },
  } = useFormContext<ProductFormInput>()
  return get(errors, name) as { message?: string } | undefined
}

export function TextField({ name, label, description, className, ...input }: BaseProps & Omit<ComponentProps<typeof Input>, 'name'>) {
  const { register } = useFormContext<ProductFormInput>()
  const error = useFieldError(name)
  return (
    <Field data-invalid={!!error} className={className}>
      <FieldLabel htmlFor={name}>{label}</FieldLabel>
      <Input id={name} aria-invalid={!!error} {...input} {...register(name)} />
      {description && <FieldDescription>{description}</FieldDescription>}
      <FieldError errors={[error]} />
    </Field>
  )
}

/** Number input; empty becomes NaN, which the schema maps to "required" or null. */
export function NumberField({
  name,
  label,
  description,
  className,
  unit,
  ...input
}: BaseProps & { unit?: string } & Omit<ComponentProps<typeof Input>, 'name' | 'type'>) {
  const { register } = useFormContext<ProductFormInput>()
  const error = useFieldError(name)
  return (
    <Field data-invalid={!!error} className={className}>
      <FieldLabel htmlFor={name}>
        {label}
        {unit && <span className="font-normal text-muted-foreground">({unit})</span>}
      </FieldLabel>
      <Input id={name} type="number" inputMode="decimal" step="any" aria-invalid={!!error} {...input} {...register(name, { valueAsNumber: true })} />
      {description && <FieldDescription>{description}</FieldDescription>}
      <FieldError errors={[error]} />
    </Field>
  )
}

export function FormSection({ title, description, children }: { title: string; description?: string; children: ReactNode }) {
  return (
    <section className="grid gap-6 border-b pb-8 last:border-b-0 lg:grid-cols-[240px_1fr]">
      <div className="space-y-1">
        <h2 className="font-medium">{title}</h2>
        {description && <p className="text-sm text-muted-foreground">{description}</p>}
      </div>
      <div className="min-w-0 space-y-4">{children}</div>
    </section>
  )
}
