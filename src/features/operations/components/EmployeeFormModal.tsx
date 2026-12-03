import { useEffect } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import LoadingSpinner from '@/components/ui/LoadingSpinner'
import Modal from '@/components/ui/Modal'
import type {
  Employee,
  EmployeeFormSubmission,
  EmployeeInput,
  EmployeeUpdate,
} from '@/features/operations/types'

const employeeFormSchema = z.object({
  fullName: z.string(),
  phone: z.string(),
  initialPassword: z.string(),
  employeeCode: z.string(),
  jobTitle: z.string(),
})

const employeeCreateSchema = z.object({
  fullName: z.string().trim().min(2, 'أدخل اسمًا من حرفين على الأقل').max(150),
  phone: z
    .string()
    .trim()
    .regex(/^\+[1-9][0-9]{7,14}$/, 'أدخل رقمًا دوليًا يبدأ بعلامة +'),
  initialPassword: z
    .string()
    .min(12, 'يجب أن تتكون كلمة المرور من 12 حرفًا على الأقل')
    .max(72, 'كلمة المرور طويلة جدًا'),
  employeeCode: z
    .string()
    .trim()
    .min(2, 'رمز الموظف قصير جدًا')
    .max(50, 'رمز الموظف طويل جدًا'),
  jobTitle: z.string().trim().max(100, 'المسمى الوظيفي طويل جدًا'),
})

const employeeUpdateSchema = z.object({
  fullName: z.string().trim().min(2, 'أدخل اسمًا من حرفين على الأقل').max(150),
  phone: z
    .string()
    .trim()
    .regex(/^\+[1-9][0-9]{7,14}$/, 'أدخل رقمًا دوليًا يبدأ بعلامة +'),
  employeeCode: z
    .string()
    .trim()
    .min(2, 'رمز الموظف قصير جدًا')
    .max(50, 'رمز الموظف طويل جدًا'),
  jobTitle: z.string().trim().max(100, 'المسمى الوظيفي طويل جدًا'),
})

type EmployeeFormValues = z.infer<typeof employeeFormSchema>

interface EmployeeFormModalProps {
  isOpen: boolean
  mode: 'create' | 'edit'
  employee?: Employee
  isLoadingEmployee?: boolean
  loadErrorMessage?: string
  isSubmitting: boolean
  errorMessage?: string
  onClose: () => void
  onRetryLoad?: () => void
  onSubmit: (submission: EmployeeFormSubmission) => void
}

const emptyValues: EmployeeFormValues = {
  fullName: '',
  phone: '',
  initialPassword: '',
  employeeCode: '',
  jobTitle: '',
}

const fieldClassName =
  'w-full rounded-lg border border-border bg-canvas px-3 py-2.5 text-text-primary outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20 aria-invalid:border-danger'

export default function EmployeeFormModal({
  isOpen,
  mode,
  employee,
  isLoadingEmployee = false,
  loadErrorMessage,
  isSubmitting,
  errorMessage,
  onClose,
  onRetryLoad,
  onSubmit,
}: EmployeeFormModalProps) {
  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors },
  } = useForm<EmployeeFormValues>({
    resolver: zodResolver(employeeFormSchema),
    defaultValues: emptyValues,
  })

  useEffect(() => {
    if (!isOpen || (mode === 'edit' && isLoadingEmployee)) return

    reset(
      employee
        ? {
            fullName: employee.fullName,
            phone: employee.phone,
            initialPassword: '',
            employeeCode: employee.employeeCode,
            jobTitle: employee.jobTitle ?? '',
          }
        : emptyValues,
    )
  }, [employee, isLoadingEmployee, isOpen, mode, reset])

  const submitForm = (values: EmployeeFormValues) => {
    if (mode === 'create') {
      const result = employeeCreateSchema.safeParse(values)
      if (!result.success) {
        for (const issue of result.error.issues) {
          const field = issue.path[0]
          if (
            field === 'fullName' ||
            field === 'phone' ||
            field === 'initialPassword' ||
            field === 'employeeCode' ||
            field === 'jobTitle'
          ) {
            setError(field, { type: 'validate', message: issue.message })
          }
        }
        return
      }

      const input: EmployeeInput = {
        ...result.data,
        jobTitle: result.data.jobTitle || undefined,
      }
      onSubmit({ mode, input })
      return
    }

    const result = employeeUpdateSchema.safeParse(values)
    if (!result.success) {
      for (const issue of result.error.issues) {
        const field = issue.path[0]
        if (
          field === 'fullName' ||
          field === 'phone' ||
          field === 'employeeCode' ||
          field === 'jobTitle'
        ) {
          setError(field, { type: 'validate', message: issue.message })
        }
      }
      return
    }

    const input: EmployeeUpdate = {
      ...result.data,
      jobTitle: result.data.jobTitle || null,
    }
    onSubmit({ mode, input })
  }

  const isEdit = mode === 'edit'

  return (
    <Modal
      isOpen={isOpen}
      title={isEdit ? 'تعديل بيانات الموظف' : 'إضافة موظف'}
      onClose={onClose}
    >
      {isEdit && isLoadingEmployee ? (
        <LoadingSpinner
          label="جارٍ تحميل بيانات الموظف..."
          size="small"
          className="min-h-32"
        />
      ) : isEdit && loadErrorMessage ? (
        <div className="space-y-4">
          <p
            role="alert"
            className="rounded-lg border border-danger/40 bg-danger-soft px-4 py-3 text-sm text-danger"
          >
            {loadErrorMessage}
          </p>
          <button
            type="button"
            onClick={onRetryLoad}
            className="font-semibold text-primary underline underline-offset-2"
          >
            إعادة المحاولة
          </button>
        </div>
      ) : (
        <form
          onSubmit={handleSubmit(submitForm)}
          noValidate
          className="space-y-5"
        >
          <div>
            <label
              htmlFor="employee-full-name"
              className="mb-2 block font-medium text-text-primary"
            >
              الاسم الكامل
            </label>
            <input
              id="employee-full-name"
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

          <div>
            <label
              htmlFor="employee-phone"
              className="mb-2 block font-medium text-text-primary"
            >
              رقم الهاتف
            </label>
            <input
              id="employee-phone"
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

          {!isEdit && (
            <div>
              <label
                htmlFor="employee-initial-password"
                className="mb-2 block font-medium text-text-primary"
              >
                كلمة المرور الأولية
              </label>
              <input
                id="employee-initial-password"
                type="password"
                autoComplete="new-password"
                minLength={12}
                maxLength={72}
                aria-invalid={Boolean(errors.initialPassword)}
                className={fieldClassName}
                {...register('initialPassword')}
              />
              {errors.initialPassword && (
                <p className="mt-1.5 text-xs text-danger">
                  {errors.initialPassword.message}
                </p>
              )}
            </div>
          )}

          <div>
            <label
              htmlFor="employee-code"
              className="mb-2 block font-medium text-text-primary"
            >
              رمز الموظف
            </label>
            <input
              id="employee-code"
              maxLength={50}
              aria-invalid={Boolean(errors.employeeCode)}
              className={fieldClassName}
              {...register('employeeCode')}
            />
            {errors.employeeCode && (
              <p className="mt-1.5 text-xs text-danger">
                {errors.employeeCode.message}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="employee-job-title"
              className="mb-2 block font-medium text-text-primary"
            >
              المسمى الوظيفي (اختياري)
            </label>
            <input
              id="employee-job-title"
              maxLength={100}
              aria-invalid={Boolean(errors.jobTitle)}
              className={fieldClassName}
              {...register('jobTitle')}
            />
            {errors.jobTitle && (
              <p className="mt-1.5 text-xs text-danger">
                {errors.jobTitle.message}
              </p>
            )}
          </div>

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
                  : 'إضافة الموظف'}
            </button>
          </div>
        </form>
      )}
    </Modal>
  )
}
