import { useEffect } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { useForm } from 'react-hook-form'
import { Link } from 'react-router'
import { z } from 'zod'
import LoadingSpinner from '@/components/ui/LoadingSpinner'
import { updateCurrentAccount } from '@/features/auth/api/authApi'
import { useAuthSession } from '@/features/auth/useAuthSession'

const profileSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, 'يجب أن يتكون الاسم من حرفين على الأقل')
    .max(150, 'يجب ألا يتجاوز الاسم 150 حرفًا'),
})

type ProfileFormValues = z.infer<typeof profileSchema>

const fieldClassName =
  'w-full rounded-xl border border-border bg-canvas px-4 py-3 text-start text-text-primary outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20 aria-invalid:border-danger'

function getErrorMessage(error: unknown): string {
  return error instanceof Error
    ? error.message
    : 'تعذّر تحديث بيانات الحساب. تحقق من اتصالك وحاول مجددًا.'
}

export default function ProfilePage() {
  const { user } = useAuthSession()
  const queryClient = useQueryClient()
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ProfileFormValues>({
    resolver: zodResolver(profileSchema),
    defaultValues: { fullName: user?.fullName ?? '' },
  })

  useEffect(() => {
    if (user) reset({ fullName: user.fullName })
  }, [reset, user])

  const updateMutation = useMutation({
    mutationFn: updateCurrentAccount,
    onSuccess: (account) => {
      queryClient.setQueryData(['auth', 'account'], account)
      reset({ fullName: account.fullName })
    },
  })

  if (!user) {
    return <LoadingSpinner label="جارٍ تحميل بيانات الحساب..." fullPage />
  }

  return (
    <section dir="rtl" className="max-w-2xl space-y-6">
      <header>
        <h1 className="text-2xl font-bold text-text-primary">الملف الشخصي</h1>
        <p className="mt-2 text-sm text-text-secondary">
          يمكنك تعديل اسم الحساب. لا يمكن تعديل رقم الهاتف من هذه الصفحة.
        </p>
      </header>

      <form
        onSubmit={handleSubmit((values) => updateMutation.mutate(values))}
        noValidate
        className="space-y-5 rounded-2xl border border-border bg-surface p-6"
      >
        {updateMutation.error && (
          <p
            role="alert"
            className="rounded-lg border border-danger/40 bg-danger-soft px-4 py-3 text-sm text-danger"
          >
            {getErrorMessage(updateMutation.error)}
          </p>
        )}

        <div>
          <label
            htmlFor="profile-full-name"
            className="mb-2 block text-sm font-medium text-text-primary"
          >
            الاسم الكامل
          </label>
          <input
            id="profile-full-name"
            autoComplete="name"
            maxLength={150}
            aria-invalid={Boolean(errors.fullName)}
            aria-describedby={errors.fullName ? 'profile-full-name-error' : undefined}
            className={fieldClassName}
            {...register('fullName')}
          />
          {errors.fullName && (
            <p
              id="profile-full-name-error"
              className="mt-1.5 text-xs text-danger"
            >
              {errors.fullName.message}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="profile-phone"
            className="mb-2 block text-sm font-medium text-text-primary"
          >
            رقم الهاتف
          </label>
          <input
            id="profile-phone"
            type="tel"
            dir="ltr"
            readOnly
            value={user.phone}
            className={`${fieldClassName} cursor-not-allowed opacity-70`}
          />
        </div>

        <div className="flex justify-start border-t border-border pt-5">
          <button
            type="submit"
            disabled={updateMutation.isPending}
            className="rounded-xl bg-primary px-5 py-3 font-semibold text-text-inverse transition hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-60"
          >
            {updateMutation.isPending ? 'جارٍ الحفظ...' : 'حفظ التعديلات'}
          </button>
        </div>
      </form>

      <section className="space-y-4 rounded-2xl border border-border bg-surface p-6">
        <div>
          <h2 className="text-lg font-semibold text-text-primary">
            كلمة المرور
          </h2>
          <p className="mt-2 text-sm text-text-secondary">
            أعد تعيين كلمة المرور باستخدام رمز التحقق المرسل إلى رقم هاتفك.
            ستحتاج إلى تسجيل الدخول مجددًا بعد إتمام العملية.
          </p>
        </div>
        <Link
          to="/forgot-password"
          state={{ phone: user.phone }}
          className="inline-flex items-center justify-center rounded-xl bg-primary px-5 py-3 font-semibold text-text-inverse transition hover:bg-primary-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-surface"
        >
          إعادة تعيين كلمة المرور
        </Link>
      </section>
    </section>
  )
}
