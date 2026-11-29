import type { Appointment, AppointmentStatus, TimeSlot } from '@/features/service-booking/types/appointment.types'
import { BOOKING_WINDOW_DAYS, CHANGE_CUTOFF_HOURS } from '@/features/service-booking/service-booking.constants'
import { istInstant, toISTDate } from '@/shared/lib/datetime'
import { serviceCenters, serviceTypes } from './data/service'
import { readStore, writeStore } from './storage'

const APPOINTMENTS_KEY = 'ev-mock:appointments:v2'
const IDEMPOTENCY_KEY = 'ev-mock:appointment-idempotency'
const SLOT_MINUTES = 30
/** Same-day bookings need this much notice. */
const LEAD_TIME_MS = 2 * 3_600_000
const DAY = 86_400_000
const HOUR = 3_600_000

export type StoredAppointment = Omit<Appointment, 'canChange'> & { userId: string }

/** Statuses that occupy a bay. */
const BLOCKING: AppointmentStatus[] = ['booked', 'confirmed', 'in_progress', 'completed']

const toMinutes = (hhmm: string) => {
  const [h, m] = hhmm.split(':').map(Number)
  return h! * 60 + m!
}
const toHHMM = (minutes: number) => `${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`

/** Weekday (0 = Sunday) of an IST calendar date. */
export const weekdayOf = (date: string) => new Date(`${date}T12:00:00+05:30`).getUTCDay()

function overlapping(list: StoredAppointment[], centerId: string, start: number, end: number, ignoreId?: string) {
  return list.filter(
    (a) => a.center.id === centerId && a.id !== ignoreId && BLOCKING.includes(a.status) && Date.parse(a.start) < end && Date.parse(a.end) > start,
  ).length
}

/**
 * Availability for one centre/day/service. A start time is free when, for the
 * whole service duration, fewer appointments overlap it than the centre has bays.
 */
export function computeSlots(
  list: StoredAppointment[],
  centerId: string,
  serviceTypeId: string,
  date: string,
  options: { ignoreAppointmentId?: string; now?: number } = {},
): { slots: TimeSlot[]; closedReason?: string } {
  const center = serviceCenters.find((c) => c.id === centerId)
  const type = serviceTypes.find((t) => t.id === serviceTypeId)
  if (!center || !type) return { slots: [], closedReason: 'Unknown centre or service.' }
  if (center.closedWeekdays.includes(weekdayOf(date))) return { slots: [], closedReason: 'This centre is closed on that day.' }

  const now = options.now ?? Date.now()
  const today = toISTDate(new Date(now))
  const last = toISTDate(new Date(now + BOOKING_WINDOW_DAYS * DAY))
  if (date < today || date > last) return { slots: [], closedReason: `Bookings open up to ${BOOKING_WINDOW_DAYS} days ahead.` }

  const slots: TimeSlot[] = []
  for (let m = toMinutes(center.opensAt); m + type.durationMinutes <= toMinutes(center.closesAt); m += SLOT_MINUTES) {
    const start = istInstant(date, toHHMM(m))
    const end = istInstant(date, toHHMM(m + type.durationMinutes))
    const s = Date.parse(start)
    const busy = overlapping(list, centerId, s, Date.parse(end), options.ignoreAppointmentId)
    slots.push({ start, end, available: s >= now + LEAD_TIME_MS && busy < center.bays })
  }
  return { slots }
}

export function canCustomerChange(a: StoredAppointment, now = Date.now()) {
  return (a.status === 'booked' || a.status === 'confirmed') && Date.parse(a.start) - now >= CHANGE_CUTOFF_HOURS * HOUR
}

export function toPublicAppointment({ userId: _u, ...a }: StoredAppointment): Appointment {
  return { ...a, canChange: canCustomerChange({ ...a, userId: _u }) }
}

export function nextReference(list: StoredAppointment[]) {
  return `SRV-${String(20_400 + list.length + Math.floor(Math.random() * 50)).padStart(5, '0')}`
}

/* ---------- Seed data ---------- */

function mulberry32(seed: number) {
  return () => {
    seed |= 0
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const SEED_VEHICLES = [
  { label: 'Hatchback EV, 40 kWh', vehicleClass: 'car' as const },
  { label: 'Compact SUV EV, 50 kWh', vehicleClass: 'car' as const },
  { label: 'Sedan EV, 60 kWh', vehicleClass: 'car' as const },
  { label: 'Electric scooter, 3 kWh', vehicleClass: 'two_wheeler' as const },
  { label: 'Electric scooter, removable 2 kWh', vehicleClass: 'two_wheeler' as const },
  { label: 'Electric motorcycle, 4 kWh', vehicleClass: 'two_wheeler' as const },
]
const STATES = ['MH', 'KA', 'TS', 'MH', 'KA']

function makeAppointment(
  list: StoredAppointment[],
  fields: { userId: string; centerId: string; serviceTypeId: string; start: string; status: AppointmentStatus; vehicle: Appointment['vehicle']; contactPhone: string; createdAt: string },
): StoredAppointment {
  const center = serviceCenters.find((c) => c.id === fields.centerId)!
  const type = serviceTypes.find((t) => t.id === fields.serviceTypeId)!
  const end = new Date(Date.parse(fields.start) + type.durationMinutes * 60_000).toISOString()
  const history: StoredAppointment['history'] = [{ status: 'booked', at: fields.createdAt }]
  if (fields.status !== 'booked') history.push({ status: fields.status, at: fields.status === 'completed' ? end : fields.createdAt })
  return {
    id: `apt_${crypto.randomUUID().slice(0, 8)}`,
    reference: `SRV-${String(20_000 + list.length).padStart(5, '0')}`,
    userId: fields.userId,
    status: fields.status,
    start: fields.start,
    end,
    serviceType: { id: type.id, name: type.name, durationMinutes: type.durationMinutes, priceFrom: type.priceFrom, currency: type.currency },
    center: { id: center.id, name: center.name, address: center.address, city: center.city, phone: center.phone },
    vehicle: fields.vehicle,
    contactPhone: fields.contactPhone,
    notes: null,
    createdAt: fields.createdAt,
    history,
  }
}

/** Fills the calendar 20 days back and 14 days ahead so some slots are genuinely taken. */
function generateAppointments(): StoredAppointment[] {
  const rand = mulberry32(6_062_026)
  const list: StoredAppointment[] = []
  const now = Date.now()
  const customers = Array.from({ length: 14 }, (_, i) => `usr_c${String(i + 1).padStart(2, '0')}`)

  for (let offset = -20; offset <= 14; offset++) {
    const date = toISTDate(new Date(now + offset * DAY))
    for (const center of serviceCenters) {
      if (center.closedWeekdays.includes(weekdayOf(date))) continue
      const target = 2 + Math.floor(rand() * (center.bays * 2))
      for (let n = 0; n < target; n++) {
        const typeId = center.serviceTypeIds[Math.floor(rand() * center.serviceTypeIds.length)]!
        const vehicle = SEED_VEHICLES[Math.floor(rand() * SEED_VEHICLES.length)]!
        const type = serviceTypes.find((t) => t.id === typeId)!
        if (type.appliesTo !== 'all' && type.appliesTo !== vehicle.vehicleClass) continue
        // Ignore the lead time when seeding past/near days.
        const free = computeSlots(list, center.id, typeId, date, { now: now - 40 * DAY }).slots.filter((s) => s.available)
        if (!free.length) break
        const slot = free[Math.floor(rand() * free.length)]!
        const past = Date.parse(slot.end) < now
        const r = rand()
        const status: AppointmentStatus = past ? (r < 0.85 ? 'completed' : r < 0.93 ? 'no_show' : 'cancelled') : r < 0.55 ? 'confirmed' : 'booked'
        list.push(
          makeAppointment(list, {
            userId: customers[Math.floor(rand() * customers.length)]!,
            centerId: center.id,
            serviceTypeId: typeId,
            start: slot.start,
            status,
            vehicle: {
              ...vehicle,
              registration: `${STATES[n % STATES.length]} ${String(1 + Math.floor(rand() * 48)).padStart(2, '0')} EV ${String(1000 + Math.floor(rand() * 8999))}`,
            },
            contactPhone: '+91 98000 00000',
            createdAt: new Date(Date.parse(slot.start) - (3 + Math.floor(rand() * 10)) * DAY).toISOString(),
          }),
        )
      }
    }
  }

  // The demo customer: one upcoming, one past.
  const demoVehicle = { label: 'Electric scooter, removable 2 kWh', registration: 'MH 02 EV 4417', vehicleClass: 'two_wheeler' as const }
  let upcomingDay = 3
  while (serviceCenters[1]!.closedWeekdays.includes(weekdayOf(toISTDate(new Date(now + upcomingDay * DAY))))) upcomingDay++
  const upcomingDate = toISTDate(new Date(now + upcomingDay * DAY))
  const upcoming = computeSlots(list, 'mum-powai', 'battery', upcomingDate).slots.find((s) => s.available)
  if (upcoming) {
    list.push(makeAppointment(list, { userId: 'usr_customer', centerId: 'mum-powai', serviceTypeId: 'battery', start: upcoming.start, status: 'confirmed', vehicle: demoVehicle, contactPhone: '+91 98200 11111', createdAt: new Date(now - 2 * DAY).toISOString() }))
  }
  const pastDate = toISTDate(new Date(now - 62 * DAY))
  list.push(makeAppointment(list, { userId: 'usr_customer', centerId: 'mum-powai', serviceTypeId: 'fitting', start: istInstant(pastDate, '11:00'), status: 'completed', vehicle: demoVehicle, contactPhone: '+91 98200 11111', createdAt: new Date(now - 70 * DAY).toISOString() }))
  return list
}

export const serviceDb = {
  all: (): StoredAppointment[] => {
    const stored = readStore<StoredAppointment[] | null>(APPOINTMENTS_KEY, null)
    if (stored) return stored
    const generated = generateAppointments()
    writeStore(APPOINTMENTS_KEY, generated)
    return generated
  },
  find: (id: string) => serviceDb.all().find((a) => a.id === id),
  save: (appointment: StoredAppointment) => {
    const others = serviceDb.all().filter((a) => a.id !== appointment.id)
    writeStore(APPOINTMENTS_KEY, [...others, appointment])
  },
  makeAppointment,
  idempotency: {
    get: (key: string) => readStore<Record<string, string>>(IDEMPOTENCY_KEY, {})[key],
    set: (key: string, id: string) => writeStore(IDEMPOTENCY_KEY, { ...readStore<Record<string, string>>(IDEMPOTENCY_KEY, {}), [key]: id }),
  },
}
