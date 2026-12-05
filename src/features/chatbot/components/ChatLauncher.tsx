import { MessageCircle, X } from 'lucide-react'
import { lazy, Suspense, useEffect, useRef } from 'react'
import { useAuth } from '@/features/auth/hooks/useAuth'
import { Button } from '@/shared/components/ui/button'
import { useChatStore } from '../store/chat.store'

const PANEL_ID = 'chat-panel'

// The chat window only downloads when first opened; hovering or focusing the launcher starts the download early.
const loadChatWindow = () => import('./ChatWindow')
const ChatWindow = lazy(() => loadChatWindow().then((m) => ({ default: m.ChatWindow })))

/** Floating chat entry point for customer-facing pages. */
export function ChatLauncher() {
  const { user, isLoading } = useAuth()
  const isOpen = useChatStore((s) => s.isOpen)
  const setOpen = useChatStore((s) => s.setOpen)
  const launcherRef = useRef<HTMLButtonElement>(null)

  // Signing in, out or switching accounts starts a fresh conversation: personal context never carries over.
  useEffect(() => {
    if (isLoading) return
    const state = useChatStore.getState()
    if (state.sessionId && state.userId !== (user?.id ?? null)) state.reset()
  }, [user?.id, isLoading])

  const close = () => {
    setOpen(false)
    launcherRef.current?.focus()
  }

  return (
    <>
      {isOpen && (
        <Suspense fallback={null}>
          <ChatWindow id={PANEL_ID} onClose={close} />
        </Suspense>
      )}
      <Button
        ref={launcherRef}
        size="icon-lg"
        aria-label={isOpen ? 'Close chat' : 'Chat with us'}
        aria-expanded={isOpen}
        aria-controls={isOpen ? PANEL_ID : undefined}
        onPointerEnter={loadChatWindow}
        onFocus={loadChatWindow}
        onClick={() => (isOpen ? close() : setOpen(true))}
        className={`fixed right-4 bottom-4 z-50 size-12 rounded-full shadow-lg ${isOpen ? 'hidden sm:inline-flex' : ''}`}
      >
        {isOpen ? <X className="size-5" /> : <MessageCircle className="size-5" />}
      </Button>
    </>
  )
}
