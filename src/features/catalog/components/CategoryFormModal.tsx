import { useEffect } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import Modal from '@/components/ui/Modal'
import type { Category, CategoryInput } from '@/features/catalog/types'

const categoryFormSchema = z.object({
  name: z.string().min(1, 'أدخل اسم التصنيف').max(150, 'الاسم طويل جدًا'),
  slug: z.string().min(1, 'أدخل المعرف النصي').max(120, 'المعرف النصي طويل جدًا'),
  description: z.string().max(2000, 'الوصف طويل جدًا'),
  isActive: z.boolean(),
})

type CategoryFormValues = z.infer<typeof categoryFormSchema>

interface CategoryFormModalProps {
  isOpen: boolean
  category: Category | null
  isSubmitting: boolean
  errorMessage?: string
  onClose: () => void
  onSubmit: (input: CategoryInput) => void
}

const emptyValues: CategoryFormValues = {
  name: '',
  slug: '',
  description: '',
  isActive: true,
}

const fieldClassName =
  'w-full rounded-lg border border-border bg-canvas px-3 py-2.5 text-text-primary outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20 aria-invalid:border-danger'

export default function CategoryFormModal({
  isOpen,
  category,
  isSubmitting,
  errorMessage,
  onClose,
  onSubmit,
}: CategoryFormModalProps) {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<CategoryFormValues>({
    resolver: zodResolver(categoryFormSchema),
    defaultValues: emptyValues,
  })

  useEffect(() => {
    if (!isOpen) return

    reset(
      category
        ? {
            name: category.name,
            slug: category.slug,
            description: category.description ?? '',
            isActive: category.isActive,
          }
        : emptyValues,
    )
  }, [category, isOpen, reset])

  const submitForm = (values: CategoryFormValues) => {
    onSubmit({
      name: values.name.trim(),
      slug: values.slug.trim(),
      description: values.description.trim() || undefined,
      isActive: values.isActive,
    })
  }

  return (
    <Modal
      isOpen={isOpen}
      title={category ? 'تعديل التصنيف' : 'إضافة تصنيف'}
      onClose={onClose}
    >
      <form onSubmit={handleSubmit(submitForm)} noValidate className="space-y-5">
        <div>
          <label
            htmlFor="category-name"
            className="mb-2 block font-medium text-text-primary"
          >
            اسم التصنيف
          </label>
          <input
            id="category-name"
            autoFocus
            maxLength={150}
            aria-invalid={Boolean(errors.name)}
            aria-describedby={errors.name ? 'category-name-error' : undefined}
            className={fieldClassName}
            {...register('name')}
          />
          {errors.name && (
            <p id="category-name-error" className="mt-1.5 text-xs text-danger">
              {errors.name.message}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="category-slug"
            className="mb-2 block font-medium text-text-primary"
          >
            المعرف النصي
          </label>
          <input
            id="category-slug"
            dir="ltr"
            maxLength={120}
            aria-invalid={Boolean(errors.slug)}
            aria-describedby={errors.slug ? 'category-slug-error' : undefined}
            className={`${fieldClassName} text-left`}
            {...register('slug')}
          />
          {errors.slug && (
            <p id="category-slug-error" className="mt-1.5 text-xs text-danger">
              {errors.slug.message}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="category-description"
            className="mb-2 block font-medium text-text-primary"
          >
            الوصف
          </label>
          <textarea
            id="category-description"
            rows={3}
            maxLength={2000}
            aria-invalid={Boolean(errors.description)}
            aria-describedby={
              errors.description ? 'category-description-error' : undefined
            }
            className={fieldClassName}
            {...register('description')}
          />
          {errors.description && (
            <p
              id="category-description-error"
              className="mt-1.5 text-xs text-danger"
            >
              {errors.description.message}
            </p>
          )}
        </div>

        <label className="flex items-center gap-3 text-text-primary">
          <input
            type="checkbox"
            className="h-4 w-4 accent-primary"
            {...register('isActive')}
          />
          التصنيف نشط
        </label>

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
              : category
                ? 'حفظ التعديلات'
                : 'إضافة التصنيف'}
          </button>
        </div>
      </form>
    </Modal>
  )
}
