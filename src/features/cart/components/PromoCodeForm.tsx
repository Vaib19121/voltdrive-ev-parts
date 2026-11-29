import { Tag, X } from 'lucide-react'
import { useState } from 'react'
import { Button } from '@/shared/components/ui/button'
import { Input } from '@/shared/components/ui/input'
import { getErrorMessage } from '@/shared/lib/api-client'
import { useApplyPromo, useRemovePromo } from '../hooks/useCart'

export function PromoCodeForm({ appliedCode }: { appliedCode: string | null }) {
  const [code, setCode] = useState('')
  const apply = useApplyPromo()
  const remove = useRemovePromo()

  if (appliedCode) {
    return (
      <div className="flex items-center justify-between gap-2 rounded-lg bg-primary/10 px-3 py-2 text-sm">
        <span className="flex items-center gap-2 font-medium text-primary">
          <Tag className="size-4" aria-hidden /> {appliedCode} applied
        </span>
        <Button variant="ghost" size="icon-xs" aria-label="Remove promo code" disabled={remove.isPending} onClick={() => remove.mutate()}>
          <X />
        </Button>
      </div>
    )
  }

  return (
    <form
      className="space-y-1.5"
      onSubmit={(event) => {
        event.preventDefault()
        if (code.trim()) apply.mutate(code.trim(), { onSuccess: () => setCode('') })
      }}
    >
      <div className="flex gap-2">
        <Input
          value={code}
          onChange={(event) => {
            setCode(event.target.value)
            if (apply.isError) apply.reset()
          }}
          placeholder="Promo code"
          aria-label="Promo code"
          aria-invalid={apply.isError}
          className="uppercase placeholder:normal-case"
        />
        <Button type="submit" variant="outline" disabled={!code.trim() || apply.isPending}>
          {apply.isPending ? 'Applying…' : 'Apply'}
        </Button>
      </div>
      {apply.isError && (
        <p role="alert" className="text-xs text-destructive">
          {getErrorMessage(apply.error)}
        </p>
      )}
    </form>
  )
}
