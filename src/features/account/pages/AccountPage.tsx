import { ProfileForm } from '@/features/account/components/ProfileForm'
import { useAuth } from '@/features/auth/hooks/useAuth'
import { PageHeader } from '@/shared/components/PageHeader'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/shared/components/ui/card'
import { formatDate } from '@/shared/lib/formatters'

export function AccountPage() {
  const { user } = useAuth()
  if (!user) return null

  return (
    <div>
      <PageHeader title="My account" description={`Member since ${formatDate(user.createdAt)}`} />
      <Card>
        <CardHeader>
          <CardTitle>Profile</CardTitle>
          <CardDescription>Used for deliveries and service appointment updates.</CardDescription>
        </CardHeader>
        <CardContent>
          <ProfileForm user={user} />
        </CardContent>
      </Card>
    </div>
  )
}
