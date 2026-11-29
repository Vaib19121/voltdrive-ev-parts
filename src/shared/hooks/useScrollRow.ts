import { useCallback, useEffect, useRef, useState } from 'react'

/**
 * Drives a horizontal scroll-snap row with prev/next buttons.
 * `contentKey` should change when the row's items change (e.g. loading → loaded)
 * so the edge state is re-measured.
 */
export function useScrollRow<T extends HTMLElement>(contentKey?: unknown) {
  const ref = useRef<T>(null)
  const [edges, setEdges] = useState({ atStart: true, atEnd: false })

  const measure = useCallback(() => {
    const el = ref.current
    if (!el) return
    const atStart = el.scrollLeft <= 4
    const atEnd = el.scrollLeft + el.clientWidth >= el.scrollWidth - 4
    setEdges((prev) => (prev.atStart === atStart && prev.atEnd === atEnd ? prev : { atStart, atEnd }))
  }, [])

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const observer = new ResizeObserver(measure)
    observer.observe(el)
    const frame = requestAnimationFrame(measure)
    return () => {
      observer.disconnect()
      cancelAnimationFrame(frame)
    }
  }, [measure, contentKey])

  /** Scrolls by one visible frame. */
  const scroll = (direction: 1 | -1) => {
    const el = ref.current
    if (!el) return
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    el.scrollBy({ left: direction * el.clientWidth, behavior: reduceMotion ? 'auto' : 'smooth' })
  }

  return { ref, onScroll: measure, canPrev: !edges.atStart, canNext: !edges.atEnd, scroll }
}
