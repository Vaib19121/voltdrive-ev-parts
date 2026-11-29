import { Heart } from 'lucide-react'
import { Link } from 'react-router'
import { paths } from '@/app/router/paths'
import { ProductGrid } from '@/features/catalog/components/ProductGrid'
import { useProducts } from '@/features/catalog/hooks/useProducts'
import { EmptyState } from '@/shared/components/EmptyState'
import { ErrorState } from '@/shared/components/ErrorState'
import { PageHeader } from '@/shared/components/PageHeader'
import { Button } from '@/shared/components/ui/button'
import { useShortlistStore } from '../store/shortlist.store'

export function FavoritesPage() {
  const favorites = useShortlistStore((s) => s.favorites)
  const query = useProducts({ ids: favorites, pageSize: 48 }, { enabled: favorites.length > 0 })
  // Keep the user's save order; drop anything no longer sold.
  const products = query.data?.items
    ? favorites.map((id) => query.data.items.find((p) => p.id === id)).filter((p) => p !== undefined)
    : undefined

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <PageHeader title="Favourites" description="Products you’ve saved on this device." />
      {!favorites.length ? (
        <EmptyState
          icon={Heart}
          title="No favourites yet"
          description="Tap the heart on any product to save it here."
          action={
            <Button asChild>
              <Link to={paths.products}>Browse products</Link>
            </Button>
          }
        />
      ) : query.isError ? (
        <ErrorState title="Couldn’t load your favourites" error={query.error} onRetry={() => query.refetch()} />
      ) : (
        <ProductGrid products={products} isLoading={query.isPending} skeletonCount={Math.min(favorites.length, 8)} emptyTitle="Your saved products are no longer sold" emptyDescription="They may have been discontinued." />
      )}
    </div>
  )
}
