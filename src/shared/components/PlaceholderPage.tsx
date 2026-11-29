import { Construction } from 'lucide-react'
import { EmptyState } from './EmptyState'
import { PageHeader } from './PageHeader'

/**
 * Temporary page body for routes whose feature hasn't been built yet.
 * Delete once every feature has a real page.
 */
export function PlaceholderPage({ title, description, step }: { title: string; description: string; step: number }) {
  return (
    <div>
      <PageHeader title={title} description={description} />
      <EmptyState
        icon={Construction}
        title="Coming soon"
        description={`This screen is scheduled for implementation step ${step}.`}
      />
    </div>
  )
}
