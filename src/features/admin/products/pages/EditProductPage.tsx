import { ArrowLeft, ExternalLink, PackageX } from 'lucide-react'
import { Link, useParams } from 'react-router'
import { paths } from '@/app/router/paths'
import { EmptyState } from '@/shared/components/EmptyState'
import { ErrorState } from '@/shared/components/ErrorState'
import { LoadingState } from '@/shared/components/LoadingState'
import { PageHeader } from '@/shared/components/PageHeader'
import { Button } from '@/shared/components/ui/button'
import { getErrorStatus } from '@/shared/lib/api-client'
import { formatDateTime } from '@/shared/lib/formatters'
import { ProductForm } from '../components/ProductForm'
import { ProductStatusBadge } from '../components/ProductStatusBadge'
import { useAdminProduct, useSaveProduct } from '../hooks/useAdminProducts'
import { toFormValues } from '../product-form.defaults'

export function EditProductPage() {
  const { productId = '' } = useParams()
  const { data: product, isPending, isError, error, refetch } = useAdminProduct(productId)
  const save = useSaveProduct(productId)

  const back = (
    <Button asChild variant="ghost" size="sm" className="mb-2 -ml-2">
      <Link to={paths.admin.products}>
        <ArrowLeft data-icon="inline-start" /> Products
      </Link>
    </Button>
  )

  if (isPending) return <LoadingState label="Loading product…" />
  if (isError && getErrorStatus(error) === 404) return <div>{back}<EmptyState icon={PackageX} title="Product not found" /></div>
  if (isError) return <ErrorState title="Couldn’t load this product" error={error} onRetry={() => refetch()} />

  return (
    <div>
      {back}
      <PageHeader
        title={product.name}
        description={
          <span className="inline-flex flex-wrap items-center gap-2">
            <ProductStatusBadge status={product.status} /> Last updated {formatDateTime(product.updatedAt)}
          </span>
        }
        actions={
          product.status === 'published' && (
            <Button asChild variant="outline">
              <Link to={paths.productDetails(product.id)} target="_blank" rel="noreferrer">
                <ExternalLink data-icon="inline-start" /> View in store
              </Link>
            </Button>
          )
        }
      />
      <ProductForm
        // Remount with fresh values after a save so "dirty" tracking restarts from the server copy.
        key={product.updatedAt}
        defaultValues={toFormValues(product)}
        submitLabel="Save changes"
        isSaving={save.isPending}
        onSubmit={(input, { onFieldErrors, markSaved }) => save.mutate(input, { onSuccess: markSaved, onError: onFieldErrors })}
      />
    </div>
  )
}
