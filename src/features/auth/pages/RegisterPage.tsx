import { Link, useLocation } from 'react-router'
import { paths } from '@/app/router/paths'
import { AuthCard } from '../components/AuthCard'
import { RegisterForm } from '../components/RegisterForm'

export function RegisterPage() {
  const location = useLocation()
  return (
    <AuthCard
      title="Create your account"
      description="Order EVs, track deliveries and book service appointments."
      footer={
        <>
          Already have an account?&nbsp;
          <Link to={paths.login} state={location.state} className="font-medium text-primary hover:underline">
            Sign in
          </Link>
        </>
      }
    >
      <RegisterForm />
    </AuthCard>
  )
}
