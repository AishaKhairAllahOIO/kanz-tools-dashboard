import { useState } from 'react'
import { useMutation } from '@tanstack/react-query'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { useLocation, useNavigate, useSearchParams } from 'react-router'
import { Eye, EyeOff } from 'lucide-react'
import { login } from '@/features/auth/api/authApi'
import { useAuthSession } from '@/features/auth/useAuthSession'
import {
  loginSchema,
  type LoginFormValues,
} from '@/features/auth/schemas/loginSchema'
import { ApiError } from '@/shared/api/client'

function getSafeReturnPath(value: string | null): string | null {
  if (!value?.startsWith('/') || value.startsWith('//')) return null

  try {
    const url = new URL(value, window.location.origin)
    if (url.origin !== window.location.origin || url.pathname === '/signin') {
      return null
    }
    return `${url.pathname}${url.search}${url.hash}`
  } catch {
    return null
  }
}

function getErrorMessage(error: unknown): string {
  if (error instanceof ApiError) {
    switch (error.code) {
      case 'INVALID_CREDENTIALS':
      case 'UNAUTHORIZED':
        return 'رقم الهاتف أو كلمة المرور غير صحيحة.'
      case 'PHONE_NOT_VERIFIED':
        return 'يرجى التحقق من رقم هاتفك قبل تسجيل الدخول.'
      case 'ACCOUNT_DISABLED':
        return 'هذا الحساب غير نشط. يرجى التواصل مع الدعم.'
      case 'VALIDATION_ERROR':
        return 'تحقق من رقم الهاتف وكلمة المرور ثم حاول مجددًا.'
      case 'TOO_MANY_REQUESTS':
        return 'محاولات كثيرة. يرجى الانتظار قليلًا ثم المحاولة مجددًا.'
    }

    if (error.status === 429) {
      return 'محاولات كثيرة. يرجى الانتظار قليلًا ثم المحاولة مجددًا.'
    }
    if (error.status !== undefined && error.status >= 500) {
      return 'حدث خطأ في الخادم. يرجى المحاولة مجددًا بعد قليل.'
    }
    if (error.status === 403) {
      return 'ليس لديك صلاحية لتسجيل الدخول بهذا الحساب.'
    }
  }
  return 'تعذّر الاتصال بالخادم. تحقق من اتصالك وحاول مجددًا.'
}

function getValidationFieldMessage(
  details: ApiError['details'],
  field: 'phone' | 'password',
): string | undefined {
  const hasFieldError = details?.some((detail) =>
    typeof detail === 'string'
      ? detail.toLowerCase().startsWith(`${field} `)
      : detail.field === field,
  )

  if (!hasFieldError) return undefined
  if (field === 'phone') {
    return 'أدخل رقم الهاتف بالصيغة الدولية، مثل +963912345678'
  }
  return 'تحقق من كلمة المرور وحاول مجددًا'
}

export default function SignInPage() {
  const { setSession } = useAuthSession()
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const location = useLocation()
  const state = location.state as { logoutError?: boolean } | null
  const {
    register,
    handleSubmit,
    setError,
    clearErrors,
    formState: { errors },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { phone: '', password: '' },
  })
  const mutation = useMutation({
    mutationFn: login,
    onSuccess: (session) => {
      setSession(session)
      navigate(getSafeReturnPath(searchParams.get('redirect')) ?? '/', {
        replace: true,
      })
    },
    onError: (error) => {
      if (!(error instanceof ApiError) || error.code !== 'VALIDATION_ERROR') {
        return
      }

      const phoneMessage = getValidationFieldMessage(error.details, 'phone')
      const passwordMessage = getValidationFieldMessage(error.details, 'password')
      if (phoneMessage) setError('phone', { type: 'server', message: phoneMessage })
      if (passwordMessage) {
        setError('password', { type: 'server', message: passwordMessage })
      }
    },
  })
  const [isPasswordVisible, setIsPasswordVisible] = useState(false)

  const onSubmit = (values: LoginFormValues) => {
    mutation.reset()
    clearErrors()
    mutation.mutate(values)
  }

  return (
    <main
      className="flex min-h-screen items-center justify-center bg-canvas px-4 py-10"
      dir="rtl"
    >
      <section className="w-full max-w-md rounded-2xl border border-border bg-surface p-7 shadow-xl sm:p-9">
        <div className="mb-8 text-center">
          <h1 className="text-2xl font-bold">تسجيل الدخول</h1>
          <p className="mt-2 text-sm text-text-secondary">
            أدخل بيانات حسابك للوصول إلى لوحة التحكم
          </p>
        </div>

        {state?.logoutError && (
          <div
            role="status"
            className="mb-5 rounded-lg border border-warning/40 bg-warning-soft px-4 py-3 text-sm text-text-primary"
          >
            تم تسجيل الخروج من هذا الجهاز، لكن تعذّر إبطال الجلسة على الخادم.
          </div>
        )}

        {mutation.isError && (
          <div
            role="alert"
            className="mb-5 rounded-lg border border-danger/40 bg-danger-soft px-4 py-3 text-sm text-danger"
          >
            {getErrorMessage(mutation.error)}
          </div>
        )}

        <form
          onSubmit={handleSubmit(onSubmit)}
          noValidate
          className="flex flex-col gap-5"
        >
          <div>
            <label
              htmlFor="phone"
              className="mb-2 block text-sm font-medium text-text-primary"
            >
              رقم الهاتف
            </label>
            <input
              id="phone"
              type="tel"
              autoComplete="username"
              inputMode="tel"
              placeholder="+963912345678"
              aria-invalid={Boolean(errors.phone)}
              aria-describedby={errors.phone ? 'phone-error' : undefined}
              className="w-full rounded-xl border border-border bg-canvas px-4 py-3 text-start text-text-primary outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20 aria-invalid:border-danger"
              {...register('phone')}
            />
            {errors.phone && (
              <p id="phone-error" className="mt-1.5 text-xs text-danger">
                {errors.phone.message}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="password"
              className="mb-2 block text-sm font-medium text-text-primary"
            >
              كلمة المرور
            </label>
            <div className="relative">
              <input
                id="password"
                type={isPasswordVisible ? 'text' : 'password'}
                autoComplete="current-password"
                aria-invalid={Boolean(errors.password)}
                aria-describedby={errors.password ? 'password-error' : undefined}
                className="w-full rounded-xl border border-border bg-canvas px-4 py-3 pe-12 text-start text-text-primary outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20 aria-invalid:border-danger"
                {...register('password')}
              />
              <button
                type="button"
                onClick={() => setIsPasswordVisible((visible) => !visible)}
                aria-label={
                  isPasswordVisible ? 'إخفاء كلمة المرور' : 'إظهار كلمة المرور'
                }
                aria-pressed={isPasswordVisible}
                className="absolute inset-y-0 end-2 flex items-center rounded-lg px-2 text-text-muted transition hover:text-text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
              >
                {isPasswordVisible ? (
                  <EyeOff aria-hidden="true" size={18} />
                ) : (
                  <Eye aria-hidden="true" size={18} />
                )}
              </button>
            </div>
            {errors.password && (
              <p id="password-error" className="mt-1.5 text-xs text-danger">
                {errors.password.message}
              </p>
            )}
          </div>

          <button
            type="submit"
            disabled={mutation.isPending}
            className="mt-1 inline-flex w-full items-center justify-center rounded-xl bg-primary px-4 py-3 font-semibold text-text-inverse transition hover:bg-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-surface disabled:cursor-not-allowed disabled:opacity-60"
          >
            {mutation.isPending ? 'جارٍ تسجيل الدخول...' : 'دخول'}
          </button>
        </form>
        <div className="mt-5 flex flex-col items-center gap-3 text-sm">
          {/* <Link
            to="/forgot-password"
            className="text-text-secondary transition hover:text-primary"
          >
            نسيت كلمة المرور؟
          </Link>
          <Link
            to="/verify-otp"
            className="text-text-secondary transition hover:text-primary"
          >
            التحقق من رقم هاتف حساب مدعو
          </Link> */}
        </div>
      </section>
    </main>
  )
}
