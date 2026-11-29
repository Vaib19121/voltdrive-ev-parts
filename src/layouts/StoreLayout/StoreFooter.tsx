import { Mail, Phone } from 'lucide-react'
import { Link } from 'react-router'
import { APP_NAME, APP_TAGLINE, SUPPORT } from '@/app/config/constants'
import { paths } from '@/app/router/paths'
import { Logo } from '@/shared/components/Logo'

const footerColumns = [
  {
    title: 'Shop',
    links: [
      { label: 'All products', to: paths.products },
      { label: 'Charging stations', to: `${paths.products}?category=charging-stations` },
      { label: 'Offers', to: `${paths.products}?onSale=true` },
      { label: 'Compare', to: paths.compare },
      { label: 'Favourites', to: paths.favorites },
    ],
  },
  {
    title: 'Fitting & repair',
    links: [
      { label: 'Book a fitting', to: paths.serviceBook },
      { label: 'My appointments', to: paths.account.appointments },
    ],
  },
  {
    title: 'Account',
    links: [
      { label: 'My account', to: paths.account.root },
      { label: 'Order history', to: paths.account.orders },
    ],
  },
]

export function StoreFooter() {
  return (
    <footer className="border-t bg-muted/30">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-12 sm:px-6 md:grid-cols-[1.5fr_repeat(3,1fr)]">
        <div className="space-y-3">
          <Logo />
          <p className="max-w-xs text-sm text-muted-foreground">{APP_TAGLINE}</p>
          <ul className="space-y-1.5 text-sm text-muted-foreground">
            <li>
              <a href={SUPPORT.phoneHref} className="inline-flex items-center gap-2 hover:text-foreground">
                <Phone className="size-4" aria-hidden /> {SUPPORT.phone}
              </a>
            </li>
            <li>
              <a href={`mailto:${SUPPORT.email}`} className="inline-flex items-center gap-2 hover:text-foreground">
                <Mail className="size-4" aria-hidden /> {SUPPORT.email}
              </a>
            </li>
            <li className="text-xs">{SUPPORT.hours}</li>
          </ul>
        </div>
        {footerColumns.map((column) => (
          <div key={column.title} className="space-y-3">
            <h2 className="text-sm font-medium">{column.title}</h2>
            <ul className="space-y-2">
              {column.links.map((link) => (
                <li key={link.to}>
                  <Link to={link.to} className="text-sm text-muted-foreground hover:text-foreground">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="border-t">
        <p className="mx-auto max-w-7xl px-4 py-4 text-xs text-muted-foreground sm:px-6">
          © {new Date().getFullYear()} {APP_NAME}. All rights reserved.
        </p>
      </div>
    </footer>
  )
}
