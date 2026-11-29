import { http, HttpResponse } from 'msw'
import {
  type Product,
  PRODUCT_CATEGORIES,
  type ProductListResponse,
  type ProductSort,
  type ProductSummary,
} from '@/features/catalog/types/catalog.types'
import { productsDb } from '@/mocks/products-db'
import { api, apiError, networkDelay, paginate } from './utils'

type Listed = Product & { unitsSold: number }

const toSummary = ({ description: _d, highlights: _h, specs: _s, inTheBox: _b, warrantyMonths: _w, unitsSold: _u, ...summary }: Listed): ProductSummary =>
  summary

const sorters: Record<ProductSort, (a: Listed, b: Listed) => number> = {
  popular: (a, b) => b.unitsSold - a.unitsSold,
  price_asc: (a, b) => a.price - b.price,
  price_desc: (a, b) => b.price - a.price,
  top_rated: (a, b) => b.rating - a.rating || b.reviewCount - a.reviewCount,
  newest: (a, b) => b.createdAt.localeCompare(a.createdAt),
}

function countBy(values: string[]) {
  const counts = new Map<string, number>()
  for (const v of values) counts.set(v, (counts.get(v) ?? 0) + 1)
  return counts
}

export const catalogHandlers = [
  http.get(api('/products'), async ({ request }) => {
    await networkDelay()
    const url = new URL(request.url)
    const get = (key: string) => url.searchParams.get(key)?.trim() || undefined
    const category = get('category')
    const brand = get('brand')
    const q = get('q')?.toLowerCase()
    const onSale = get('onSale') === 'true'
    const excludeId = get('excludeId')
    const ids = get('ids')?.split(',').filter(Boolean)
    const sort = (get('sort') ?? 'popular') as ProductSort

    const all = productsDb.published()
    const list = all
      .filter((p) => !category || p.category === category)
      .filter((p) => !brand || p.brand === brand)
      .filter((p) => !onSale || p.compareAtPrice !== null)
      .filter((p) => p.id !== excludeId)
      .filter((p) => !ids || ids.includes(p.id))
      .filter((p) => !q || [p.name, p.brand, p.sku, p.shortDescription, p.compatibility].some((field) => field.toLowerCase().includes(q)))
      .sort(sorters[sort] ?? sorters.popular)

    const page = paginate(list, url, 12)
    const categoryCounts = countBy(all.map((p) => p.category))
    const body: ProductListResponse = {
      ...page,
      items: page.items.map(toSummary),
      facets: {
        categories: PRODUCT_CATEGORIES.map((value) => ({ value, count: categoryCounts.get(value) ?? 0 })),
        brands: [...countBy(all.map((p) => p.brand))].map(([value, count]) => ({ value, count })).sort((a, b) => b.count - a.count),
      },
    }
    return HttpResponse.json(body)
  }),

  http.get(api('/products/:productId'), async ({ params }) => {
    await networkDelay()
    const product = productsDb.findPublished(String(params.productId))
    return product ? HttpResponse.json(product) : apiError(404, 'That product isn’t available.')
  }),
]
