import { format, formatDistanceToNow, parseISO } from 'date-fns'

const currencyFormatters = new Map<string, Intl.NumberFormat>()

export function formatCurrency(amount: number, currency = 'INR', locale = 'en-IN') {
  const key = `${locale}:${currency}`
  let formatter = currencyFormatters.get(key)
  if (!formatter) {
    formatter = new Intl.NumberFormat(locale, { style: 'currency', currency, maximumFractionDigits: 0 })
    currencyFormatters.set(key, formatter)
  }
  return formatter.format(amount)
}

export function formatNumber(value: number, locale = 'en-IN') {
  return new Intl.NumberFormat(locale).format(value)
}

export function formatDate(value: string | Date, pattern = 'dd MMM yyyy') {
  return format(typeof value === 'string' ? parseISO(value) : value, pattern)
}

export function formatDateTime(value: string | Date) {
  return formatDate(value, 'dd MMM yyyy, h:mm a')
}

export function formatRelative(value: string | Date) {
  return formatDistanceToNow(typeof value === 'string' ? parseISO(value) : value, { addSuffix: true })
}

export function getInitials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]!.toUpperCase())
    .join('')
}

/** Short money for chart axes and tiles: ₹12.4L, ₹1.2Cr. */
export function formatCompactCurrency(amount: number, currency = 'INR', locale = 'en-IN') {
  return new Intl.NumberFormat(locale, { style: 'currency', currency, notation: 'compact', maximumFractionDigits: 1 }).format(amount)
}
