import { useEffect, useState } from 'react'
import { useMutation } from '@tanstack/react-query'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { useLocation } from 'react-router'
import { useAuthSession } from '@/features/auth/useAuthSession'
import {
  requestPasswordResetOtp,
  resendOtp,
  resetPassword,
  verifyPasswordResetOtp,
} from '@/features/auth/api/authApi'
import {
  forgotPasswordSchema,
  resetPasswordSchema,
  verifyOtpSchema,
  type ForgotPasswordFormValues,
  type ResetPasswordFormValues,
  type VerifyOtpFormValues,
} from '@/features/auth/schemas/recoverySchemas'
import type {
  OtpSentResponse,
  ResetPasswordRequest,
} from '@/shared/types/api'

type RecoveryStep = 'request' | 'verify' | 'reset' | 'complete'

const fieldClassName =
  'w-full rounded-xl border border-border bg-canvas px-4 py-3 text-start text-text-primary outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20 aria-invalid:border-danger'

function getErrorMessage(error: unknown): string {
  return error instanceof Error
    ? error.message
    : 'تعذّر الاتصال بالخادم. تحقق من اتصالك وحاول مجددًا.'
}

function FieldError({ id, message }: { id: string; message?: string }) {
  if (!message) return null
  return (
    <p id={id} className="mt-1.5 text-xs text-danger">
      {message}
    </p>
  )
}

function MutationError({ error }: { error: unknown }) {
  if (!error) return null
  return (
    <div
      role="alert"
      className="rounded-lg border border-danger/40 bg-danger-soft px-4 py-3 text-sm text-danger"
    >
      {getErrorMessage(error)}
    </div>
  )
}

function RequestOtpForm({
  initialPhone,
  onSent,
}: {
  initialPhone: string
  onSent: (phone: string, response: OtpSentResponse) => void
}) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ForgotPasswordFormValues>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: { phone: initialPhone },
  })
  const mutation = useMutation({
    mutationFn: requestPasswordResetOtp,
    onSuccess: (response, values) => onSent(values.phone, response),
  })

  return (
    <form
      onSubmit={handleSubmit((values) => mutation.mutate(values))}
      noValidate
      className="flex flex-col gap-5"
    >
      <MutationError error={mutation.error} />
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
        <FieldError id="phone-error" message={errors.phone?.message} />
      </div>
      <button
        type="submit"
        disabled={mutation.isPending}
        className="inline-flex w-full items-center justify-center rounded-xl bg-primary px-4 py-3 font-semibold text-text-inverse transition hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-60"
      >
        {mutation.isPending ? 'جارٍ الإرسال...' : 'إرسال رمز التحقق'}
      </button>
    </form>
  )
}

function VerifyOtpForm({
  phone,
  otpDetails,
  onResent,
  onVerified,
}: {
  phone: string
  otpDetails: OtpSentResponse
  onResent: (response: OtpSentResponse) => void
  onVerified: (resetToken: string) => void
}) {
  const [resendCooldown, setResendCooldown] = useState(
    otpDetails.resendAvailableIn,
  )
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<VerifyOtpFormValues>({
    resolver: zodResolver(verifyOtpSchema),
    defaultValues: { phone, otp: '' },
  })
  const mutation = useMutation({
    mutationFn: verifyPasswordResetOtp,
    onSuccess: ({ resetToken }) => onVerified(resetToken),
  })
  const resendMutation = useMutation({
    mutationFn: () => resendOtp({ phone, purpose: 'PASSWORD_RESET' }),
    onSuccess: (response) => {
      setResendCooldown(response.resendAvailableIn)
      onResent(response)
    },
  })

  useEffect(() => {
    if (resendCooldown <= 0) return

    const timer = window.setTimeout(
      () => setResendCooldown((remaining) => Math.max(remaining - 1, 0)),
      1000,
    )
    return () => window.clearTimeout(timer)
  }, [resendCooldown])

  return (
    <form
      onSubmit={handleSubmit((values) => mutation.mutate(values))}
      noValidate
      className="flex flex-col gap-5"
    >
      <p className="text-sm text-text-secondary">
        أدخل الرمز المرسل إلى {phone}
      </p>
      <MutationError error={mutation.error} />
      <div
        role="status"
        className="space-y-1 rounded-lg border border-border bg-canvas px-4 py-3 text-sm text-text-secondary"
      >
        <p>{otpDetails.message}</p>
        <p>صلاحية الرمز: {otpDetails.expiresIn} ثانية</p>
        <p>يمكنك طلب رمز جديد بعد: {resendCooldown} ثانية</p>
      </div>
      <MutationError error={resendMutation.error} />
      <input type="hidden" {...register('phone')} />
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
        <FieldError id="otp-error" message={errors.otp?.message} />
      </div>
      <button
        type="submit"
        disabled={mutation.isPending}
        className="inline-flex w-full items-center justify-center rounded-xl bg-primary px-4 py-3 font-semibold text-text-inverse transition hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-60"
      >
        {mutation.isPending ? 'جارٍ التحقق...' : 'تحقق من الرمز'}
      </button>
      <button
        type="button"
        disabled={resendMutation.isPending || resendCooldown > 0}
        onClick={() => resendMutation.mutate()}
        className="inline-flex w-full items-center justify-center rounded-xl border border-primary px-4 py-3 font-semibold text-primary transition hover:bg-primary/5 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {resendMutation.isPending
          ? 'جارٍ إرسال الرمز...'
          : resendCooldown > 0
            ? `إعادة إرسال الرمز بعد ${resendCooldown} ثانية`
            : 'إعادة إرسال الرمز'}
      </button>
    </form>
  )
}

function ResetPasswordForm({
  resetToken,
  onComplete,
}: {
  resetToken: string
  onComplete: () => void
}) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ResetPasswordFormValues>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: { password: '', passwordConfirmation: '' },
  })
  const mutation = useMutation({
    mutationFn: (values: ResetPasswordFormValues) =>
      resetPassword({ ...values, resetToken } satisfies ResetPasswordRequest),
    onSuccess: onComplete,
  })

  return (
    <form
      onSubmit={handleSubmit((values) => mutation.mutate(values))}
      noValidate
      className="flex flex-col gap-5"
    >
      <MutationError error={mutation.error} />
      <div>
        <label htmlFor="password" className="mb-2 block text-sm font-medium">
          كلمة المرور الجديدة
        </label>
        <input
          id="password"
          type="password"
          autoComplete="new-password"
          aria-invalid={Boolean(errors.password)}
          aria-describedby={errors.password ? 'password-error' : undefined}
          className={fieldClassName}
          {...register('password')}
        />
        <FieldError id="password-error" message={errors.password?.message} />
      </div>
      <div>
        <label
          htmlFor="passwordConfirmation"
          className="mb-2 block text-sm font-medium"
        >
          تأكيد كلمة المرور
        </label>
        <input
          id="passwordConfirmation"
          type="password"
          autoComplete="new-password"
          aria-invalid={Boolean(errors.passwordConfirmation)}
          aria-describedby={
            errors.passwordConfirmation ? 'password-confirmation-error' : undefined
          }
          className={fieldClassName}
          {...register('passwordConfirmation')}
        />
        <FieldError
          id="password-confirmation-error"
          message={errors.passwordConfirmation?.message}
        />
      </div>
      <button
        type="submit"
        disabled={mutation.isPending}
        className="inline-flex w-full items-center justify-center rounded-xl bg-primary px-4 py-3 font-semibold text-text-inverse transition hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-60"
      >
        {mutation.isPending ? 'جارٍ تحديث كلمة المرور...' : 'تحديث كلمة المرور'}
      </button>
    </form>
  )
}

export default function ForgotPasswordPage() {
  const location = useLocation()
  const { clearSession } = useAuthSession()
  const locationState = location.state as { phone?: unknown } | null
  const initialPhone =
    typeof locationState?.phone === 'string' ? locationState.phone : ''
  const [step, setStep] = useState<RecoveryStep>('request')
  const [phone, setPhone] = useState(initialPhone)
  const [otpDetails, setOtpDetails] = useState<OtpSentResponse | null>(null)
  const [resetToken, setResetToken] = useState('')

  const title =
    step === 'request'
      ? 'استعادة كلمة المرور'
      : step === 'verify'
        ? 'التحقق من الرمز'
        : step === 'reset'
          ? 'تعيين كلمة مرور جديدة'
          : 'تم تحديث كلمة المرور'

  return (
    <main
      className="flex min-h-screen items-center justify-center bg-canvas px-4 py-10"
      dir="rtl"
    >
      <section className="w-full max-w-md rounded-2xl border border-border bg-surface p-7 shadow-xl sm:p-9">
        <div className="mb-8 text-center">
          <h1>{title}</h1>
          <p className="mt-2 text-sm text-text-secondary">
            {step === 'request' &&
              'أدخل رقم هاتفك لإرسال رمز استعادة كلمة المرور.'}
            {step === 'verify' &&
              'إذا كان الرقم مسجلًا، ستصلك رسالة تحتوي على رمز التحقق.'}
            {step === 'reset' && 'اختر كلمة مرور جديدة لا تقل عن 12 حرفًا.'}
            {step === 'complete' && 'يمكنك الآن تسجيل الدخول بكلمة المرور الجديدة.'}
          </p>
        </div>

        {step === 'request' && (
          <RequestOtpForm
            initialPhone={initialPhone}
            onSent={(submittedPhone, response) => {
              setPhone(submittedPhone)
              setOtpDetails(response)
              setStep('verify')
            }}
          />
        )}
        {step === 'verify' && otpDetails && (
          <VerifyOtpForm
            phone={phone}
            otpDetails={otpDetails}
            onResent={setOtpDetails}
            onVerified={(token) => {
              setResetToken(token)
              setStep('reset')
            }}
          />
        )}
        {step === 'reset' && (
          <ResetPasswordForm
            resetToken={resetToken}
            onComplete={() => {
              clearSession()
              setStep('complete')
            }}
          />
        )}
      </section>
    </main>
  )
}
