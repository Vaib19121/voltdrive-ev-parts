/**
 * Service centres operate in India Standard Time. Appointment times are shown in
 * IST regardless of the viewer's device timezone, so "10:30" means the same slot
 * to the customer and to the service centre.
 */
export const APP_TIMEZONE = 'Asia/Kolkata'
export const IST_OFFSET = '+05:30'

const fmt = (options: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat('en-IN', { timeZone: APP_TIMEZONE, ...options })
const timeFormat = fmt({ hour: 'numeric', minute: '2-digit', hour12: true })
const dayFormat = fmt({ weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })
const longDayFormat = fmt({ weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })
const isoDateFormat = new Intl.DateTimeFormat('en-CA', { timeZone: APP_TIMEZONE, year: 'numeric', month: '2-digit', day: '2-digit' })

export const formatTimeIST = (iso: string) => timeFormat.format(new Date(iso)).toUpperCase()
export const formatDayIST = (iso: string) => dayFormat.format(new Date(iso))
export const formatLongDayIST = (iso: string) => longDayFormat.format(new Date(iso))

/** Calendar date (YYYY-MM-DD) in IST for an instant. */
export const toISTDate = (date: Date | string) => isoDateFormat.format(typeof date === 'string' ? new Date(date) : date)

/** Builds an ISO instant from an IST calendar date and wall-clock time. */
export const istInstant = (date: string, time: string) => `${date}T${time}:00${IST_OFFSET}`

/** Calendar date picked in a date picker (local Date at midnight) → YYYY-MM-DD, without timezone shifts. */
export function pickerDateToString(date: Date) {
  const y = date.getFullYear()
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${y}-${m}-${d}`
}

/** YYYY-MM-DD → local Date at midnight for a date picker. */
export function stringToPickerDate(value: string) {
  const [y, m, d] = value.split('-').map(Number)
  return new Date(y!, m! - 1, d!)
}
