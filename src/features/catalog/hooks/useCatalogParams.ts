import { useSearchParams } from 'react-router'
import { parseCatalogParams, toCatalogSearchParams } from '../catalog-params'
import type { ProductFilters } from '../types/catalog.types'

/** Catalogue filters live in the URL so a filtered listing can be shared and survives reloads. */
export function useCatalogParams() {
  const [searchParams, setSearchParams] = useSearchParams()
  const filters = parseCatalogParams(searchParams)

  /** Merges a patch; any change other than the page resets to page 1. */
  const setFilters = (patch: Partial<ProductFilters>, options: { replace?: boolean } = {}) => {
    const next = { ...filters, ...patch }
    if (!('page' in patch)) next.page = undefined
    setSearchParams(toCatalogSearchParams(next), { replace: options.replace, preventScrollReset: true })
  }

  /** Clears search, brand and offer filters but keeps the category. */
  const clearFilters = () => setSearchParams(toCatalogSearchParams({ category: filters.category, sort: filters.sort }))

  return { filters, setFilters, clearFilters }
}
