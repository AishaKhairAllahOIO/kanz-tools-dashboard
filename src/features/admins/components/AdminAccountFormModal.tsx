import { useEffect, useState } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { Eye, EyeOff } from 'lucide-react'
import { z } from 'zod'
import LoadingSpinner from '@/components/ui/LoadingSpinner'
import Modal from '@/components/ui/Modal'
import type {
  AdminAccount,
  AdminAccountFormSubmission,
} from '@/features/admins/types'

const formSchema = z.object({
  fullName: z.string().trim().min(2, 'أدخل اسمًا من حرفين على الأقل').max(150),
  phone: z.string(),
  initialPassword: z.string(),
})

const createSchema = z.object({
  fullName: z.string().trim().min(2, 'أدخل اسمًا من حرفين على الأقل').max(150),
  phone: z
    .string()
    .regex(/^\+[1-9][0-9]{7,14}$/, 'أدخل رقمًا دوليًا يبدأ بعلامة +'),
  initialPassword: z
    .string()
    .min(12, 'يجب أن تتكون كلمة المرور من 12 حرفًا على الأقل')
    .max(72, 'كلمة المرور طويلة جدًا'),
})

const updateSchema = formSchema.pick({ fullName: true })
type AdminFormValues = z.infer<typeof formSchema>

interface AdminAccountFormModalProps {
  isOpen: boolean
  mode: 'create' | 'edit'
  admin?: AdminAccount
  isLoadingAdmin?: boolean
  loadErrorMessage?: string
  isSubmitting: boolean
  errorMessage?: string
  onClose: () => void
  onSubmit: (submission: AdminAccountFormSubmission) => void
}

const fieldClassName =
  'w-full rounded-lg border border-border bg-canvas px-3 py-2.5 text-text-primary outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20 aria-invalid:border-danger'

export default function AdminAccountFormModal({
  isOpen,
  mode,
  admin,
  isLoadingAdmin = false,
  loadErrorMessage,
  isSubmitting,
  errorMessage,
  onClose,
  onSubmit,
}: AdminAccountFormModalProps) {
  const [isPasswordVisible, setIsPasswordVisible] = useState(false)
  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors },
  } = useForm<AdminFormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: { fullName: '', phone: '', initialPassword: '' },
  })

  useEffect(() => {
    if (!isOpen || (mode === 'edit' && isLoadingAdmin)) return

    reset({
      fullName: admin?.fullName ?? '',
      phone: '',
      initialPassword: '',
    })
  }, [admin, isLoadingAdmin, isOpen, mode, reset])

  const submitForm = (values: AdminFormValues) => {
    setIsPasswordVisible(false)

    if (mode === 'create') {
      const result = createSchema.safeParse(values)
      if (!result.success) {
        for (const issue of result.error.issues) {
          const field = issue.path[0]
          if (
            field === 'fullName' ||
            field === 'phone' ||
            field === 'initialPassword'
          ) {
            setError(field, { type: 'validate', message: issue.message })
          }
        }
        return
      }

      onSubmit({ mode, input: result.data })
      return
    }

    const result = updateSchema.safeParse(values)
    if (!result.success) {
      for (const issue of result.error.issues) {
        const field = issue.path[0]
        if (field === 'fullName') {
          setError(field, { type: 'validate', message: issue.message })
        }
      }
      return
    }

    onSubmit({ mode, input: result.data })
  }

  const isEdit = mode === 'edit'

  return (
    <Modal
      isOpen={isOpen}
      title={isEdit ? 'تعديل بيانات المشرف' : 'إضافة مشرف'}
      onClose={() => {
        setIsPasswordVisible(false)
        onClose()
      }}
    >
      {isEdit && isLoadingAdmin ? (
        <LoadingSpinner
          label="جارٍ تحميل بيانات المشرف..."
          size="small"
          className="min-h-32"
        />
      ) : isEdit && loadErrorMessage ? (
        <p
          role="alert"
          className="rounded-lg border border-danger/40 bg-danger-soft px-4 py-3 text-sm text-danger"
        >
          {loadErrorMessage}
        </p>
      ) : (
        <form
          onSubmit={handleSubmit(submitForm)}
          noValidate
          className="space-y-5"
        >
          <div>
            <label
              htmlFor="admin-full-name"
              className="mb-2 block font-medium text-text-primary"
            >
              الاسم الكامل
            </label>
            <input
              id="admin-full-name"
              autoFocus
              maxLength={150}
              aria-invalid={Boolean(errors.fullName)}
              className={fieldClassName}
              {...register('fullName')}
            />
            {errors.fullName && (
              <p className="mt-1.5 text-xs text-danger">
                {errors.fullName.message}
              </p>
            )}
          </div>

          {!isEdit && (
            <>
              <div>
                <label
                  htmlFor="admin-phone"
                  className="mb-2 block font-medium text-text-primary"
                >
                  رقم الهاتف
                </label>
                <input
                  id="admin-phone"
                  type="tel"
                  dir="ltr"
                  placeholder="+963..."
                  aria-invalid={Boolean(errors.phone)}
                  className={`${fieldClassName} text-left`}
                  {...register('phone')}
                />
                {errors.phone && (
                  <p className="mt-1.5 text-xs text-danger">
                    {errors.phone.message}
                  </p>
                )}
              </div>
              <div>
                <label
                  htmlFor="admin-initial-password"
                  className="mb-2 block font-medium text-text-primary"
                >
                  كلمة المرور الأولية
                </label>
                <div className="relative">
                  <input
                    id="admin-initial-password"
                    type={isPasswordVisible ? 'text' : 'password'}
                    autoComplete="new-password"
                    minLength={12}
                    maxLength={72}
                    aria-invalid={Boolean(errors.initialPassword)}
                    className={`${fieldClassName} pe-12`}
                    {...register('initialPassword')}
                  />
                  <button
                    type="button"
                    onClick={() => setIsPasswordVisible((visible) => !visible)}
                    aria-label={
                      isPasswordVisible
                        ? 'إخفاء كلمة المرور'
                        : 'إظهار كلمة المرور'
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
                {errors.initialPassword && (
                  <p className="mt-1.5 text-xs text-danger">
                    {errors.initialPassword.message}
                  </p>
                )}
              </div>
            </>
          )}

          {errorMessage && (
            <p
              role="alert"
              className="rounded-lg border border-danger/40 bg-danger-soft px-4 py-3 text-sm text-danger"
            >
              {errorMessage}
            </p>
          )}

          <div className="flex justify-end gap-3 border-t border-border pt-5">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="rounded-lg border border-border px-4 py-2.5 font-medium text-text-primary transition hover:bg-surface-muted disabled:cursor-not-allowed disabled:opacity-60"
            >
              إلغاء
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="rounded-lg bg-primary px-4 py-2.5 font-semibold text-text-inverse transition hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSubmitting
                ? 'جارٍ الحفظ...'
                : isEdit
                  ? 'حفظ التعديلات'
                  : 'إضافة المشرف'}
            </button>
          </div>
        </form>
      )}
    </Modal>
  )
}
