import { Bot, Headset, X } from 'lucide-react'
import { useEffect, useRef } from 'react'
import { ErrorState } from '@/shared/components/ErrorState'
import { LoadingState } from '@/shared/components/LoadingState'
import { Button } from '@/shared/components/ui/button'
import { useChat } from '../hooks/useChat'
import { ChatInput } from './ChatInput'
import { MessageList } from './MessageList'
import { SuggestedQuestions } from './SuggestedQuestions'

export function ChatWindow({ id, onClose }: { id: string; onClose: () => void }) {
  const chat = useChat()
  const inputRef = useRef<HTMLTextAreaElement>(null)
  const { begin } = chat

  // On open only: start the conversation if needed and put the cursor in the input.
  useEffect(() => {
    begin()
    inputRef.current?.focus()
    // eslint-disable-next-line react-hooks/exhaustive-deps -- run once per panel open
  }, [])

  const last = chat.messages.at(-1)
  const suggestions = !chat.isReplying && last?.role === 'assistant' ? (last.suggestions ?? []) : []

  return (
    <div
      id={id}
      role="dialog"
      aria-modal="false"
      aria-labelledby={`${id}-title`}
      onKeyDown={(e) => e.key === 'Escape' && onClose()}
      className="fixed inset-0 z-50 flex flex-col bg-background sm:inset-auto sm:right-4 sm:bottom-20 sm:h-[min(600px,calc(100svh-7rem))] sm:w-[380px] sm:rounded-2xl sm:border sm:shadow-xl"
    >
      <header className="flex items-center gap-3 border-b px-4 py-3">
        <span className="flex size-8 items-center justify-center rounded-full bg-primary text-primary-foreground" aria-hidden>
          <Bot className="size-4" />
        </span>
        <div className="min-w-0 flex-1">
          <h2 id={`${id}-title`} className="text-sm font-semibold">
            VoltDrive assistant
          </h2>
          <p className="text-xs text-muted-foreground">Automated help · a person is a tap away</p>
        </div>
        <Button variant="ghost" size="icon-sm" aria-label="Talk to a person" title="Talk to a person" onClick={chat.escalate} disabled={chat.isReplying || !chat.sessionId}>
          <Headset />
        </Button>
        <Button variant="ghost" size="icon-sm" aria-label="Close chat" onClick={onClose}>
          <X />
        </Button>
      </header>

      {chat.isStarting && !chat.messages.length ? (
        <LoadingState label="Connecting…" className="flex-1" />
      ) : chat.startError && !chat.messages.length ? (
        <ErrorState title="Chat is unavailable" error={new Error(chat.startError)} onRetry={chat.retryStart} className="flex-1" />
      ) : (
        <MessageList messages={chat.messages} isReplying={chat.isReplying} onRetry={chat.retry} />
      )}

      {chat.sendError && <p role="alert" className="px-4 pb-1 text-xs text-destructive">{chat.sendError}</p>}
      <SuggestedQuestions suggestions={suggestions} disabled={chat.isReplying} onPick={chat.sendText} />
      <ChatInput ref={inputRef} disabled={chat.isReplying || !chat.sessionId} onSend={chat.sendText} />
      <p className="px-4 pb-2 text-center text-[10px] text-muted-foreground">Don’t share card numbers or passwords in chat.</p>
    </div>
  )
}
