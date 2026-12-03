import { useMutation } from '@tanstack/react-query'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { useNavigate, useSearchParams } from 'react-router'
import { verifyInvitedAdminPhone } from '@/features/auth/api/authApi'
import { useAuthSession } from '@/features/auth/useAuthSession'
import {
  verifyOtpSchema,
  type VerifyOtpFormValues,
} from '@/features/auth/schemas/recoverySchemas'

const fieldClassName =
  'w-full rounded-xl border border-border bg-canvas px-4 py-3 text-start text-text-primary outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20 aria-invalid:border-danger'

function getErrorMessage(error: unknown): string {
  return error instanceof Error
    ? error.message
    : 'تعذّر الاتصال بالخادم. تحقق من اتصالك وحاول مجددًا.'
}

export default function VerifyInvitedAdminPage() {
  const [searchParams] = useSearchParams()
  const { setSession } = useAuthSession()
  const navigate = useNavigate()
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<VerifyOtpFormValues>({
    resolver: zodResolver(verifyOtpSchema),
    defaultValues: {
      phone: searchParams.get('phone') ?? '',
      otp: '',
    },
  })
  const mutation = useMutation({
    mutationFn: verifyInvitedAdminPhone,
    onSuccess: (session) => {
      setSession(session)
      void navigate('/', { replace: true })
    },
  })

  return (
    <main
      className="flex min-h-screen items-center justify-center bg-canvas px-4 py-10"
      dir="rtl"
    >
      <section className="w-full max-w-md rounded-2xl border border-border bg-surface p-7 shadow-xl sm:p-9">
        <div className="mb-8 text-center">
          <h1>التحقق من رقم الهاتف</h1>
          <p className="mt-2 text-sm text-text-secondary">
            أدخل رقم الهاتف ورمز التحقق المرسل بعد إنشاء حسابك.
          </p>
        </div>

        <form
          onSubmit={handleSubmit((values) => mutation.mutate(values))}
          noValidate
          className="flex flex-col gap-5"
        >
          {mutation.isError && (
            <div
              role="alert"
              className="rounded-lg border border-danger/40 bg-danger-soft px-4 py-3 text-sm text-danger"
            >
              {getErrorMessage(mutation.error)}
            </div>
          )}
          <div>
            <label htmlFor="phone" className="mb-2 block text-sm font-medium">
              رقم الهاتف
            </label>
            <input
              id="phone"
              type="tel"
              inputMode="tel"
              autoComplete="tel"
              placeholder="+963912345678"
              aria-invalid={Boolean(errors.phone)}
              aria-describedby={errors.phone ? 'phone-error' : undefined}
              className={fieldClassName}
              {...register('phone')}
            />
            {errors.phone && (
              <p id="phone-error" className="mt-1.5 text-xs text-danger">
                {errors.phone.message}
              </p>
            )}
          </div>
          <div>
            <label htmlFor="otp" className="mb-2 block text-sm font-medium">
              رمز التحقق
            </label>
            <input
              id="otp"
              type="text"
              inputMode="numeric"
              autoComplete="one-time-code"
              maxLength={6}
              aria-invalid={Boolean(errors.otp)}
              aria-describedby={errors.otp ? 'otp-error' : undefined}
              className={fieldClassName}
              {...register('otp')}
            />
            {errors.otp && (
              <p id="otp-error" className="mt-1.5 text-xs text-danger">
                {errors.otp.message}
              </p>
            )}
          </div>
          <button
            type="submit"
            disabled={mutation.isPending}
            className="inline-flex w-full items-center justify-center rounded-xl bg-primary px-4 py-3 font-semibold text-text-inverse transition hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-60"
          >
            {mutation.isPending ? 'جارٍ التحقق...' : 'تأكيد رقم الهاتف'}
          </button>
          
        </form>
      </section>
    </main>
  )
}
