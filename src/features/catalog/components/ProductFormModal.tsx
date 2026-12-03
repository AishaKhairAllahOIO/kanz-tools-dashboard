import { useEffect } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import Modal from '@/components/ui/Modal'
import type {
  Category,
  Product,
  ProductInput,
} from '@/features/catalog/types'

const productFormSchema = z.object({
  categoryId: z.string().min(1, 'اختر تصنيفًا'),
  name: z.string().min(1, 'أدخل اسم المنتج').max(150, 'اسم المنتج طويل جدًا'),
  description: z.string().max(2000, 'الوصف طويل جدًا'),
  safetyInformation: z.string().max(255, 'معلومات السلامة طويلة جدًا'),
  mediaIds: z.array(z.string().uuid()),
})

type ProductFormValues = z.infer<typeof productFormSchema>

interface ProductFormModalProps {
  isOpen: boolean
  product: Product | null
  categories: Category[]
  isSubmitting: boolean
  errorMessage?: string
  onClose: () => void
  onSubmit: (input: ProductInput) => void
}

const emptyValues: ProductFormValues = {
  categoryId: '',
  name: '',
  description: '',
  safetyInformation: '',
  mediaIds: [],
}

const fieldClassName =
  'w-full rounded-lg border border-border bg-canvas px-3 py-2.5 text-text-primary outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20 aria-invalid:border-danger'

export default function ProductFormModal({
  isOpen,
  product,
  categories,
  isSubmitting,
  errorMessage,
  onClose,
  onSubmit,
}: ProductFormModalProps) {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ProductFormValues>({
    resolver: zodResolver(productFormSchema),
    defaultValues: emptyValues,
  })

  useEffect(() => {
    if (!isOpen) return

    reset(
      product
        ? {
            categoryId: product.categoryId,
            name: product.name,
            description: product.description ?? '',
            safetyInformation: product.safetyInformation ?? '',
            mediaIds: product.media.map((media) => media.id),
          }
        : emptyValues,
    )
  }, [isOpen, product, reset])

  const submitForm = (values: ProductFormValues) => {
    onSubmit({
      categoryId: values.categoryId,
      name: values.name.trim(),
      description: values.description.trim() || undefined,
      safetyInformation: values.safetyInformation.trim() || undefined,
      mediaIds: values.mediaIds,
    })
  }

  const availableCategories = categories.filter(
    (category) => category.isActive || category.id === product?.categoryId,
  )

  return (
    <Modal
      isOpen={isOpen}
      title={product ? 'تعديل المنتج' : 'إضافة منتج'}
      onClose={onClose}
    >
      <form onSubmit={handleSubmit(submitForm)} noValidate className="space-y-5">
        {product?.media.map((media, index) => (
          <input
            key={media.id}
            type="hidden"
            {...register(`mediaIds.${index}`)}
          />
        ))}
        <div>
          <label
            htmlFor="product-category"
            className="mb-2 block font-medium text-text-primary"
          >
            التصنيف
          </label>
          <select
            id="product-category"
            autoFocus
            aria-invalid={Boolean(errors.categoryId)}
            aria-describedby={
              errors.categoryId ? 'product-category-error' : undefined
            }
            className={fieldClassName}
            {...register('categoryId')}
          >
            <option value="">اختر تصنيفًا</option>
            {availableCategories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>
          {errors.categoryId && (
            <p
              id="product-category-error"
              className="mt-1.5 text-xs text-danger"
            >
              {errors.categoryId.message}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="product-name"
            className="mb-2 block font-medium text-text-primary"
          >
            اسم المنتج
          </label>
          <input
            id="product-name"
            maxLength={150}
            aria-invalid={Boolean(errors.name)}
            aria-describedby={errors.name ? 'product-name-error' : undefined}
            className={fieldClassName}
            {...register('name')}
          />
          {errors.name && (
            <p id="product-name-error" className="mt-1.5 text-xs text-danger">
              {errors.name.message}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="product-description"
            className="mb-2 block font-medium text-text-primary"
          >
            الوصف
          </label>
          <textarea
            id="product-description"
            rows={3}
            maxLength={2000}
            aria-invalid={Boolean(errors.description)}
            aria-describedby={
              errors.description ? 'product-description-error' : undefined
            }
            className={fieldClassName}
            {...register('description')}
          />
          {errors.description && (
            <p
              id="product-description-error"
              className="mt-1.5 text-xs text-danger"
            >
              {errors.description.message}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="product-safety-information"
            className="mb-2 block font-medium text-text-primary"
          >
            معلومات السلامة
          </label>
          <textarea
            id="product-safety-information"
            rows={2}
            maxLength={255}
            aria-invalid={Boolean(errors.safetyInformation)}
            aria-describedby={
              errors.safetyInformation
                ? 'product-safety-information-error'
                : undefined
            }
            className={fieldClassName}
            {...register('safetyInformation')}
          />
          {errors.safetyInformation && (
            <p
              id="product-safety-information-error"
              className="mt-1.5 text-xs text-danger"
            >
              {errors.safetyInformation.message}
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
            disabled={isSubmitting || availableCategories.length === 0}
            className="rounded-lg bg-primary px-4 py-2.5 font-semibold text-text-inverse transition hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSubmitting
              ? 'جارٍ الحفظ...'
              : product
                ? 'حفظ التعديلات'
                : 'إضافة المنتج'}
          </button>
        </div>
      </form>
    </Modal>
  )
}
