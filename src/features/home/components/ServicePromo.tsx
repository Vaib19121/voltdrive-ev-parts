import { CalendarCheck2, Clock, MapPin } from 'lucide-react'
import { Link } from 'react-router'
import { paths } from '@/app/router/paths'
import { Button } from '@/shared/components/ui/button'

export function ServicePromo() {
  return (
    <section aria-labelledby="service-promo-h" className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <div className="grid items-center gap-8 overflow-hidden rounded-2xl bg-primary p-8 text-primary-foreground sm:p-10 lg:grid-cols-[1.3fr_1fr]">
        <div className="space-y-4">
          <h2 id="service-promo-h" className="font-heading text-2xl font-semibold sm:text-3xl">
            Need it fitted? Book a slot in minutes.
          </h2>
          <p className="max-w-xl text-primary-foreground/85">
            Part fitting, battery checks, charger installation and repairs at four VoltDrive centres — for parts bought here or elsewhere.
          </p>
          <Button asChild size="lg" variant="secondary" className="h-11 px-5">
            <Link to={paths.serviceBook}>Book a fitting</Link>
          </Button>
        </div>
        <ul className="grid gap-3 text-sm">
          {[
            { icon: MapPin, text: 'Bengaluru · Mumbai · Pune · Hyderabad' },
            { icon: Clock, text: 'Live slot availability, same-day where possible' },
            { icon: CalendarCheck2, text: 'Free cancellation up to 24 hours before' },
          ].map(({ icon: Icon, text }) => (
            <li key={text} className="flex items-center gap-3 rounded-xl bg-primary-foreground/10 px-4 py-3">
              <Icon className="size-5 shrink-0" aria-hidden /> {text}
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
