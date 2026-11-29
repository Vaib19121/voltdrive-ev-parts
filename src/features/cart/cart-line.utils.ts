import { categoryLabels } from '@/features/catalog/catalog.constants'
import type { OrderLine } from '@/features/orders/types/order.types'

/** "Ampwise · Spare Parts" — shown under the product name in cart, checkout, orders and admin. */
export const lineSubtitle = (line: OrderLine) => `${line.brand} · ${categoryLabels[line.category]}`
