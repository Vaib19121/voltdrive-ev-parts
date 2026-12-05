import { ImageOff, Loader2, Upload } from 'lucide-react'
import { useRef, useState } from 'react'
import { get, useFormContext, useWatch } from 'react-hook-form'
import { toast } from 'sonner'
import { Button } from '@/shared/components/ui/button'
import { Field, FieldDescription, FieldError, FieldLabel } from '@/shared/components/ui/field'
import { Input } from '@/shared/components/ui/input'
import { getErrorMessage } from '@/shared/lib/api-client'
import { adminProductsApi } from '../api/admin-products.api'
import type { ProductFormInput } from '../schemas/product-admin.schema'

const ACCEPT = 'image/jpeg,image/png,image/webp'
const MAX_BYTES = 5 * 1024 * 1024

/**
 * Product photo: upload a file (stored in object storage by the backend) or type a URL.
 * Either way the form keeps only the URL in imageUrl; the product is saved with the form's Save button.
 */
export function ProductImageField() {
  const {
    register,
    setValue,
    control,
    formState: { errors },
  } = useFormContext<ProductFormInput>()
  const imageUrl = useWatch({ control, name: 'imageUrl' }) as string | null | undefined
  const fileInput = useRef<HTMLInputElement>(null)
  const [uploading, setUploading] = useState(false)
  const [previewFailed, setPreviewFailed] = useState<string | null>(null)
  const error = get(errors, 'imageUrl') as { message?: string } | undefined
  const url = imageUrl?.trim() ?? ''

  async function upload(file: File) {
    if (!ACCEPT.split(',').includes(file.type)) return toast.error('Use a JPEG, PNG or WebP image.')
    if (file.size > MAX_BYTES) return toast.error('Images can be at most 5 MB.')
    setUploading(true)
    try {
      const uploaded = await adminProductsApi.uploadImage(file)
      setValue('imageUrl', uploaded, { shouldDirty: true, shouldValidate: true })
      toast.success('Image uploaded. Save the product to use it.')
    } catch (e) {
      toast.error(getErrorMessage(e, 'The image couldn’t be uploaded.'))
    } finally {
      setUploading(false)
    }
  }

  return (
    <Field data-invalid={!!error} className="sm:col-span-2">
      <FieldLabel htmlFor="imageUrl">Image</FieldLabel>
      <div className="flex items-start gap-4">
        <div className="flex size-20 shrink-0 items-center justify-center overflow-hidden rounded-md border bg-muted">
          {url && previewFailed !== url ? (
            <img src={url} alt="" className="size-full object-cover" onError={() => setPreviewFailed(url)} />
          ) : (
            <ImageOff className="size-6 text-muted-foreground" aria-hidden />
          )}
        </div>
        <div className="min-w-0 flex-1 space-y-2">
          <div className="flex gap-2">
            <Input
              id="imageUrl"
              inputMode="url"
              placeholder="https://… or /images/products/my-product.jpg"
              aria-invalid={!!error}
              {...register('imageUrl')}
            />
            <Button type="button" variant="outline" disabled={uploading} onClick={() => fileInput.current?.click()}>
              {uploading ? <Loader2 className="animate-spin" /> : <Upload />}
              {uploading ? 'Uploading…' : 'Upload'}
            </Button>
            <input
              ref={fileInput}
              type="file"
              accept={ACCEPT}
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0]
                e.target.value = '' // allow choosing the same file again
                if (file) void upload(file)
              }}
            />
          </div>
          <FieldDescription>Optional. JPEG, PNG or WebP up to 5 MB, or paste a URL. Without a photo the illustration is shown.</FieldDescription>
          <FieldError errors={[error]} />
        </div>
      </div>
    </Field>
  )
}
