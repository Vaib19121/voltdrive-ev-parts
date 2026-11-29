import { Link, useLocation } from 'react-router'
import { paths } from '@/app/router/paths'
import { AuthCard } from '../components/AuthCard'
import { LoginForm } from '../components/LoginForm'

export function LoginPage() {
  const location = useLocation()
  return (
    <AuthCard
      title="Sign in"
      description="Access your orders, fitting appointments and saved products."
      footer={
        <>
          New to VoltDrive?&nbsp;
          {/* Carry `from` along so registering also returns the user where they were going. */}
          <Link to={paths.register} state={location.state} className="font-medium text-primary hover:underline">
            Create an account
          </Link>
        </>
      }
    >
      <LoginForm />
    </AuthCard>
  )
}
