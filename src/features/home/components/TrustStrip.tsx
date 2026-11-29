import { BadgeCheck, Headset, ShieldCheck, Truck } from 'lucide-react'
import { SUPPORT } from '@/app/config/constants'

const items = [
  { icon: Truck, title: 'Fast, free shipping', body: 'Dispatched in 1–2 days; free on orders of ₹5,000 or more' },
  { icon: BadgeCheck, title: 'Genuine, warrantied parts', body: 'Up to 5 years’ warranty, 7-day returns on unused items' },
  { icon: ShieldCheck, title: 'Secure payments', body: 'Cards, UPI and net banking via our payment partner' },
  { icon: Headset, title: 'Real people, real help', body: `Support ${SUPPORT.hours}` },
]

export function TrustStrip() {
  return (
    <section aria-label="Why buy from us" className="border-y bg-muted/30">
      <ul className="mx-auto grid max-w-7xl gap-6 px-4 py-8 sm:grid-cols-2 sm:px-6 lg:grid-cols-4">
        {items.map(({ icon: Icon, title, body }) => (
          <li key={title} className="flex items-start gap-3">
            <span className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
              <Icon className="size-5" aria-hidden />
            </span>
            <span>
              <span className="block font-medium">{title}</span>
              <span className="block text-sm text-muted-foreground">{body}</span>
            </span>
          </li>
        ))}
      </ul>
    </section>
  )
}
