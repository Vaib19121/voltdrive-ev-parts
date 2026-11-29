import { PRODUCT_CATEGORIES, type ProductCategory, type ProductFilters, type ProductSort, SORT_OPTIONS } from './types/catalog.types'

const isCategory = (v: string | null): v is ProductCategory => PRODUCT_CATEGORIES.includes(v as ProductCategory)
const isSort = (v: string | null): v is ProductSort => SORT_OPTIONS.includes(v as ProductSort)

/** URL → filters. Unknown values are dropped rather than sent to the server. */
export function parseCatalogParams(params: URLSearchParams): ProductFilters {
  const category = params.get('category')
  const sort = params.get('sort')
  const page = Number(params.get('page'))
  return {
    category: isCategory(category) ? category : undefined,
    brand: params.get('brand')?.trim() || undefined,
    q: params.get('q')?.trim() || undefined,
    sort: isSort(sort) ? sort : undefined,
    onSale: params.get('onSale') === 'true' || undefined,
    page: Number.isInteger(page) && page > 1 ? page : undefined,
  }
}

/** Filters → query string params (also used for API requests). Omits empty values; arrays become CSV. */
export function toCatalogSearchParams(filters: ProductFilters) {
  const params: Record<string, string> = {}
  for (const [key, value] of Object.entries(filters)) {
    if (value === undefined || value === '' || value === false) continue
    params[key] = Array.isArray(value) ? value.join(',') : String(value)
  }
  return params
}

export const catalogHref = (base: string, filters: ProductFilters) => {
  const qs = new URLSearchParams(toCatalogSearchParams(filters)).toString()
  return qs ? `${base}?${qs}` : base
}
