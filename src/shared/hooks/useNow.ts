import { useState } from 'react'

/** Current time, captured once on mount — keeps renders pure (no Date.now() during render). */
export function useNow() {
  const [now] = useState(() => Date.now())
  return now
}
