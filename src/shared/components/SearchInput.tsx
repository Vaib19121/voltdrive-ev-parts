import { Search, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { Input } from '@/shared/components/ui/input'
import { cn } from '@/shared/lib/utils'

interface SearchInputProps {
  /** Current committed value from the URL. */
  value: string | undefined
  onCommit: (value: string | undefined) => void
  placeholder: string
  label: string
  delayMs?: number
  className?: string
}

/** Search box that types freely and commits to the URL after a pause. */
export function SearchInput({ value, onCommit, placeholder, label, delayMs = 350, className }: SearchInputProps) {
  const [text, setText] = useState(value ?? '')
  const [syncedValue, setSyncedValue] = useState(value)
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)

  // URL changed from outside (e.g. "Clear filters", back button): adopt it.
  if (value !== syncedValue) {
    setSyncedValue(value)
    if ((value ?? '') !== text.trim()) setText(value ?? '')
  }

  useEffect(() => () => clearTimeout(timer.current), [])

  const commit = (next: string, immediate = false) => {
    clearTimeout(timer.current)
    const run = () => onCommit(next.trim() || undefined)
    if (immediate) run()
    else timer.current = setTimeout(run, delayMs)
  }

  return (
    <div className={cn('relative w-full', className)}>
      <Search className="pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
      <Input
        type="search"
        value={text}
        placeholder={placeholder}
        aria-label={label}
        className="pr-8 pl-8 [&::-webkit-search-cancel-button]:hidden"
        onChange={(event) => {
          setText(event.target.value)
          commit(event.target.value)
        }}
        onKeyDown={(event) => {
          if (event.key === 'Enter') commit(text, true)
        }}
      />
      {text && (
        <button
          type="button"
          aria-label="Clear search"
          className="absolute top-1/2 right-2 -translate-y-1/2 rounded text-muted-foreground hover:text-foreground"
          onClick={() => {
            setText('')
            commit('', true)
          }}
        >
          <X className="size-4" />
        </button>
      )}
    </div>
  )
}
