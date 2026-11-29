import { AlertCircle, Bot, RotateCw } from 'lucide-react'
import { cn } from '@/shared/lib/utils'
import type { ChatMessage } from '../types/chat.types'
import { ChatBlocks } from './ChatBlocks'

interface MessageBubbleProps {
  message: ChatMessage
  onRetry?: (message: ChatMessage) => void
}

export function MessageBubble({ message, onRetry }: MessageBubbleProps) {
  const mine = message.role === 'user'
  return (
    <li className={cn('flex gap-2', mine && 'justify-end')}>
      {!mine && (
        <span className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary" aria-hidden>
          <Bot className="size-4" />
        </span>
      )}
      <div className={cn('max-w-[85%] min-w-0', mine && 'flex flex-col items-end')}>
        <span className="sr-only">{mine ? 'You said:' : 'Assistant said:'}</span>
        <div
          className={cn(
            'rounded-2xl px-3 py-2 text-sm',
            mine ? 'rounded-br-sm bg-primary text-primary-foreground' : 'rounded-bl-sm bg-muted',
            message.status === 'sending' && 'opacity-70',
          )}
        >
          {/* Plain text only: React escapes it, and nothing from the assistant is ever parsed as HTML. */}
          <p className="break-words whitespace-pre-wrap">{message.text}</p>
          {message.blocks && <ChatBlocks blocks={message.blocks} />}
        </div>
        {message.status === 'failed' && (
          <button type="button" onClick={() => onRetry?.(message)} className="mt-1 flex items-center gap-1 text-xs text-destructive hover:underline">
            <AlertCircle className="size-3" aria-hidden /> Not sent · <RotateCw className="size-3" aria-hidden /> Retry
          </button>
        )}
      </div>
    </li>
  )
}
