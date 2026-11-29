import { ArrowLeft } from 'lucide-react'
import { Link, useNavigate } from 'react-router'
import { paths } from '@/app/router/paths'
import { PageHeader } from '@/shared/components/PageHeader'
import { Button } from '@/shared/components/ui/button'
import { ProductForm } from '../components/ProductForm'
import { useSaveProduct } from '../hooks/useAdminProducts'
import { emptyProduct } from '../product-form.defaults'

export function CreateProductPage() {
  const save = useSaveProduct()
  const navigate = useNavigate()

  return (
    <div>
      <Button asChild variant="ghost" size="sm" className="mb-2 -ml-2">
        <Link to={paths.admin.products}>
          <ArrowLeft data-icon="inline-start" /> Products
        </Link>
      </Button>
      <PageHeader title="New product" description="Start as a draft; publish when the listing is ready." />
      <ProductForm
        defaultValues={emptyProduct()}
        submitLabel="Create product"
        isSaving={save.isPending}
        onSubmit={(input, { onFieldErrors, markSaved }) =>
          save.mutate(input, {
            onSuccess: (product) => {
              markSaved()
              navigate(paths.admin.productEdit(product.id), { replace: true })
            },
            onError: onFieldErrors,
          })
        }
      />
    </div>
  )
}
