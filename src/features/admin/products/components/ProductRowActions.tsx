import { Archive, ExternalLink, Eye, EyeOff, MoreHorizontal, Pencil, RotateCcw, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router'
import { paths } from '@/app/router/paths'
import { ConfirmDialog } from '@/shared/components/ConfirmDialog'
import { Button } from '@/shared/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/shared/components/ui/dropdown-menu'
import { useDeleteProduct, useSetProductStatus } from '../hooks/useAdminProducts'
import type { AdminProductSummary } from '../types/product-admin.types'

export function ProductRowActions({ product }: { product: AdminProductSummary }) {
  const setStatus = useSetProductStatus()
  const remove = useDeleteProduct()
  const [confirm, setConfirm] = useState<'archive' | 'delete' | null>(null)
  const change = (status: AdminProductSummary['status']) => setStatus.mutate({ id: product.id, status })

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" size="icon-sm" aria-label={`Actions for ${product.name}`} disabled={setStatus.isPending || remove.isPending}>
            <MoreHorizontal />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem asChild>
            <Link to={paths.admin.productEdit(product.id)}>
              <Pencil /> Edit
            </Link>
          </DropdownMenuItem>
          {product.status === 'published' && (
            <DropdownMenuItem asChild>
              <Link to={paths.productDetails(product.id)} target="_blank" rel="noreferrer">
                <ExternalLink /> View in store
              </Link>
            </DropdownMenuItem>
          )}
          <DropdownMenuSeparator />
          {product.status !== 'published' && product.status !== 'archived' && (
            <DropdownMenuItem onSelect={() => change('published')}>
              <Eye /> Publish
            </DropdownMenuItem>
          )}
          {product.status === 'published' && (
            <DropdownMenuItem onSelect={() => change('draft')}>
              <EyeOff /> Unpublish (back to draft)
            </DropdownMenuItem>
          )}
          {product.status === 'archived' ? (
            <DropdownMenuItem onSelect={() => change('draft')}>
              <RotateCcw /> Restore as draft
            </DropdownMenuItem>
          ) : (
            <DropdownMenuItem onSelect={() => setConfirm('archive')}>
              <Archive /> Archive
            </DropdownMenuItem>
          )}
          {product.status === 'draft' && (
            <DropdownMenuItem variant="destructive" onSelect={() => setConfirm('delete')}>
              <Trash2 /> Delete draft
            </DropdownMenuItem>
          )}
        </DropdownMenuContent>
      </DropdownMenu>

      <ConfirmDialog
        open={confirm === 'archive'}
        onOpenChange={(open) => !open && setConfirm(null)}
        title={`Archive ${product.name}?`}
        description="It will be removed from the storefront. Existing orders are not affected, and you can restore it later."
        confirmLabel="Archive"
        isPending={setStatus.isPending}
        onConfirm={() => setStatus.mutate({ id: product.id, status: 'archived' }, { onSettled: () => setConfirm(null) })}
      />
      <ConfirmDialog
        open={confirm === 'delete'}
        onOpenChange={(open) => !open && setConfirm(null)}
        destructive
        title={`Delete ${product.name}?`}
        description="This permanently deletes the draft. This can’t be undone."
        confirmLabel="Delete"
        isPending={remove.isPending}
        onConfirm={() => remove.mutate(product.id, { onSettled: () => setConfirm(null) })}
      />
    </>
  )
}
