import { ArrowRight, BatteryFull, ChevronLeft, ChevronRight, EvCharger, type LucideIcon, Pause, Play, Tag, Wrench } from 'lucide-react'
import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router'
import { paths } from '@/app/router/paths'
import { catalogHref } from '@/features/catalog/catalog-params'
import { Button } from '@/shared/components/ui/button'
import { useMediaQuery } from '@/shared/hooks/useMediaQuery'
import { cn } from '@/shared/lib/utils'

interface Slide {
  eyebrow: string
  title: string
  body: string
  cta: { label: string; to: string }
  secondary?: { label: string; to: string }
  art: { icon: LucideIcon; color: string }
  /** Tailwind gradient for the slide background (works in light and dark). */
  tone: string
}

const slides: Slide[] = [
  {
    eyebrow: 'Home charging',
    title: 'Charge overnight with a 7.4 kW wall charger',
    body: 'Smart chargers with scheduling and solar mode, installed by our technicians.',
    cta: { label: 'Shop chargers', to: catalogHref(paths.products, { category: 'chargers' }) },
    secondary: { label: 'Charging stations', to: catalogHref(paths.products, { category: 'charging-stations' }) },
    art: { icon: EvCharger, color: '#b8860b' },
    tone: 'from-amber-500/20 via-yellow-500/10 to-transparent',
  },
  {
    eyebrow: 'Electrifying deals',
    title: 'Up to 20% off parts and accessories',
    body: 'Limited-time prices on helmets, batteries, chargers and spares. Free shipping over ₹5,000.',
    cta: { label: 'Shop offers', to: catalogHref(paths.products, { onSale: true }) },
    art: { icon: Tag, color: '#b6312b' },
    tone: 'from-rose-500/20 via-orange-500/10 to-transparent',
  },
  {
    eyebrow: 'Batteries',
    title: 'Swappable packs that add 70 km',
    body: 'Certified LFP and NMC packs for scooters and motorcycles, with up to 5 years’ warranty.',
    cta: { label: 'Shop batteries', to: catalogHref(paths.products, { category: 'batteries' }) },
    art: { icon: BatteryFull, color: '#1f5fa8' },
    tone: 'from-sky-500/20 via-indigo-500/10 to-transparent',
  },
  {
    eyebrow: 'Fitting & repair',
    title: 'We’ll fit it for you',
    body: 'Book part fitting, battery checks or charger installation at a centre near you — live slot availability.',
    cta: { label: 'Book a fitting', to: paths.serviceBook },
    secondary: { label: 'Spare parts', to: catalogHref(paths.products, { category: 'spare-parts' }) },
    art: { icon: Wrench, color: '#13867a' },
    tone: 'from-teal-500/20 via-emerald-500/10 to-transparent',
  },
]

const INTERVAL_MS = 6000

/**
 * Accessible auto-rotating banner: pauses on hover/focus, has an explicit
 * pause control, and never auto-advances for users who prefer reduced motion.
 */
export function HeroCarousel() {
  const [index, setIndex] = useState(0)
  const [paused, setPaused] = useState(false)
  const [hovered, setHovered] = useState(false)
  const reducedMotion = useMediaQuery('(prefers-reduced-motion: reduce)')
  const playing = !paused && !hovered && !reducedMotion

  const go = useCallback((next: number) => setIndex((next + slides.length) % slides.length), [])

  useEffect(() => {
    if (!playing) return
    const id = setInterval(() => setIndex((i) => (i + 1) % slides.length), INTERVAL_MS)
    return () => clearInterval(id)
  }, [playing])

  return (
    <section
      aria-roledescription="carousel"
      aria-label="Highlights"
      className="relative overflow-hidden border-b"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocus={() => setHovered(true)}
      onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && setHovered(false)}
      onKeyDown={(e) => {
        if (e.key === 'ArrowRight') go(index + 1)
        if (e.key === 'ArrowLeft') go(index - 1)
      }}
    >
      <div className="relative min-h-[460px] sm:min-h-[420px]" aria-live={playing ? 'off' : 'polite'}>
        {slides.map((slide, i) => (
          <div
            key={slide.title}
            role="group"
            aria-roledescription="slide"
            aria-label={`${i + 1} of ${slides.length}: ${slide.eyebrow}`}
            aria-hidden={i !== index}
            inert={i !== index}
            className={cn(
              'absolute inset-0 bg-gradient-to-br transition-opacity duration-700 motion-reduce:transition-none',
              slide.tone,
              i === index ? 'opacity-100' : 'pointer-events-none opacity-0',
            )}
          >
            <div className="mx-auto grid h-full max-w-7xl items-center gap-6 px-4 py-10 sm:px-6 md:grid-cols-[1.1fr_1fr] md:py-14">
              <div className="space-y-5">
                <p className="text-sm font-medium tracking-wide text-primary uppercase">{slide.eyebrow}</p>
                <h2 className="font-heading text-3xl font-bold tracking-tight text-balance sm:text-4xl lg:text-5xl">{slide.title}</h2>
                <p className="max-w-lg text-muted-foreground sm:text-lg">{slide.body}</p>
                <div className="flex flex-wrap gap-3">
                  <Button asChild size="lg" className="h-11 px-5">
                    <Link to={slide.cta.to}>
                      {slide.cta.label} <ArrowRight data-icon="inline-end" />
                    </Link>
                  </Button>
                  {slide.secondary && (
                    <Button asChild size="lg" variant="outline" className="h-11 px-5">
                      <Link to={slide.secondary.to}>{slide.secondary.label}</Link>
                    </Button>
                  )}
                </div>
              </div>
              <div className="hidden justify-center md:flex" aria-hidden>
                <span className="flex size-64 items-center justify-center rounded-full lg:size-72" style={{ backgroundColor: `${slide.art.color}1f`, color: slide.art.color }}>
                  <slide.art.icon className="size-32 lg:size-36" strokeWidth={1.2} />
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="absolute inset-x-0 bottom-4 mx-auto flex max-w-7xl items-center gap-2 px-4 sm:px-6">
        <Button variant="outline" size="icon-sm" className="rounded-full bg-background/80" aria-label="Previous slide" onClick={() => go(index - 1)}>
          <ChevronLeft />
        </Button>
        <Button variant="outline" size="icon-sm" className="rounded-full bg-background/80" aria-label="Next slide" onClick={() => go(index + 1)}>
          <ChevronRight />
        </Button>
        <div className="flex items-center gap-1.5 px-2" role="group" aria-label="Choose slide">
          {slides.map((slide, i) => (
            <button
              key={slide.title}
              type="button"
              aria-label={`Go to slide ${i + 1}: ${slide.eyebrow}`}
              aria-current={i === index}
              onClick={() => go(i)}
              className={cn('h-2 rounded-full transition-all', i === index ? 'w-6 bg-primary' : 'w-2 bg-foreground/25 hover:bg-foreground/40')}
            />
          ))}
        </div>
        {!reducedMotion && (
          <Button variant="ghost" size="icon-sm" className="ml-auto rounded-full" aria-label={paused ? 'Play slideshow' : 'Pause slideshow'} onClick={() => setPaused((p) => !p)}>
            {paused ? <Play /> : <Pause />}
          </Button>
        )}
      </div>
    </section>
  )
}
