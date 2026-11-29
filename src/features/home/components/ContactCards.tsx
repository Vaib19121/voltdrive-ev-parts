import { Mail, MapPin, Phone } from 'lucide-react'
import { Link } from 'react-router'
import { SUPPORT } from '@/app/config/constants'
import { paths } from '@/app/router/paths'
import { SectionHeading } from './SectionHeading'

export function ContactCards() {
  const cardClass = 'flex h-full items-start gap-4 rounded-xl border bg-card p-5 transition-colors hover:border-primary hover:bg-primary/5'
  const iconClass = 'flex size-11 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary'
  return (
    <section aria-labelledby="contact-h" className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <SectionHeading id="contact-h" title="Get in touch" description={`We’re around ${SUPPORT.hours}.`} />
      <ul className="grid gap-4 md:grid-cols-3">
        <li>
          <Link to={paths.serviceBook} className={cardClass}>
            <span className={iconClass}>
              <MapPin className="size-5" aria-hidden />
            </span>
            <span>
              <span className="block font-medium">Visit a centre</span>
              <span className="block text-sm text-muted-foreground">Part fitting and repairs in Bengaluru, Mumbai, Pune and Hyderabad</span>
            </span>
          </Link>
        </li>
        <li>
          <a href={SUPPORT.phoneHref} className={cardClass}>
            <span className={iconClass}>
              <Phone className="size-5" aria-hidden />
            </span>
            <span>
              <span className="block font-medium">Call us</span>
              <span className="block text-sm text-muted-foreground">{SUPPORT.phone}</span>
            </span>
          </a>
        </li>
        <li>
          <a href={`mailto:${SUPPORT.email}`} className={cardClass}>
            <span className={iconClass}>
              <Mail className="size-5" aria-hidden />
            </span>
            <span>
              <span className="block font-medium">Email us</span>
              <span className="block text-sm text-muted-foreground">{SUPPORT.email}</span>
            </span>
          </a>
        </li>
      </ul>
    </section>
  )
}
