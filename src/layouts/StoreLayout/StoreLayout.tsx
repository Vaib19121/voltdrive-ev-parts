import { Outlet, ScrollRestoration } from 'react-router'
import { ChatLauncher } from '@/features/chatbot/components/ChatLauncher'
import { CompareTray } from '@/features/shortlist/components/CompareTray'
import { NavigationProgress } from '@/shared/components/NavigationProgress'
import { StoreFooter } from './StoreFooter'
import { StoreHeader } from './StoreHeader'

export function StoreLayout() {
  return (
    <div className="flex min-h-svh flex-col">
      <NavigationProgress />
      <StoreHeader />
      <main className="flex-1">
        <Outlet />
      </main>
      <StoreFooter />
      <CompareTray />
      <ChatLauncher />
      <ScrollRestoration />
    </div>
  )
}
