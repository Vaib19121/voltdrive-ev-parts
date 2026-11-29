import { SendHorizontal } from 'lucide-react'
import { forwardRef, useState } from 'react'
import { Button } from '@/shared/components/ui/button'
import { cn } from '@/shared/lib/utils'
import { CHAT_MAX_LENGTH } from '../types/chat.types'

interface ChatInputProps {
  disabled?: boolean
  onSend: (text: string) => void
}

export const ChatInput = forwardRef<HTMLTextAreaElement, ChatInputProps>(function ChatInput({ disabled, onSend }, ref) {
  const [text, setText] = useState('')
  const remaining = CHAT_MAX_LENGTH - text.length

  const submit = () => {
    if (!text.trim() || disabled) return
    onSend(text)
    setText('')
  }

  return (
    <form
      className="flex items-end gap-2 border-t p-3"
      onSubmit={(e) => {
        e.preventDefault()
        submit()
      }}
    >
      <div className="relative flex-1">
        <label htmlFor="chat-input" className="sr-only">
          Message
        </label>
        <textarea
          ref={ref}
          id="chat-input"
          rows={1}
          value={text}
          maxLength={CHAT_MAX_LENGTH}
          placeholder="Ask about parts, orders or fitting…"
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => {
            // Enter sends; Shift+Enter adds a new line.
            if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
              e.preventDefault()
              submit()
            }
          }}
          className="field-sizing-content max-h-28 min-h-9 w-full resize-none rounded-lg border bg-background px-3 py-2 text-sm outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
        />
        {remaining < 80 && (
          <span className={cn('absolute right-2 bottom-1 text-[10px] text-muted-foreground', remaining < 20 && 'text-destructive')} aria-live="polite">
            {remaining}
          </span>
        )}
      </div>
      <Button type="submit" size="icon" disabled={disabled || !text.trim()} aria-label="Send message">
        <SendHorizontal />
      </Button>
    </form>
  )
})
