import { login } from '@/features/auth/api/authApi'
import { useAuth } from '@/shared/hooks/useAuth'
import { ChevronLeftIcon } from 'lucide-react'
import { Link, useNavigate } from 'react-router'
import AuthDivider from '../components/AuthDivider'
import SignInFormFields from '../components/SignInFormFields'
import SignInHeader from '../components/SignInHeader'
import { SocialButtons } from '../components/SocialButtons'
import type { SignInFormData } from '../components/schema'

export default function LoginPage() {
  const auth = useAuth()
  const navigate = useNavigate()

  async function handleSubmit(data: SignInFormData) {
    const res = await login(data)
    auth.login(res.token)
    navigate('/', { replace: true })
  }

  return (
    <div className="flex w-full flex-1 flex-col lg:w-1/2">
      <div className="mx-auto mb-5 w-full max-w-md sm:pt-10">
        <Link
          to="/"
          className="inline-flex items-center text-sm text-gray-500 transition-colors hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300"
        >
          <ChevronLeftIcon className="size-4" />
          Back to dashboard
        </Link>
      </div>

      <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center">
        <SignInHeader />

        <SocialButtons />
        <AuthDivider />
        <SignInFormFields onSubmit={handleSubmit} />

        <div className="mt-5">
          <p className="text-center text-sm font-normal text-gray-700 sm:text-start dark:text-gray-400">
            Don&apos;t have an account?{' '}
            <Link
              to="/signup"
              className="text-blue-600 hover:text-blue-700 dark:text-blue-400"
            >
              Sign Up
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}
