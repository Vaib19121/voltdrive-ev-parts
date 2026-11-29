interface SuggestedQuestionsProps {
  suggestions: string[]
  disabled?: boolean
  onPick: (text: string) => void
}

export function SuggestedQuestions({ suggestions, disabled, onPick }: SuggestedQuestionsProps) {
  if (!suggestions.length) return null
  return (
    <div className="flex gap-2 overflow-x-auto px-4 pb-2" role="group" aria-label="Suggested questions">
      {suggestions.map((s) => (
        <button
          key={s}
          type="button"
          disabled={disabled}
          onClick={() => onPick(s)}
          className="shrink-0 rounded-full border bg-background px-3 py-1 text-xs whitespace-nowrap hover:border-primary hover:text-primary disabled:opacity-50"
        >
          {s}
        </button>
      ))}
    </div>
  )
}
